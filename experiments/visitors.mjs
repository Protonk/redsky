// Optional operator for experiments/diary.cjs. Only "visit" calls a model.
// A visitor receives inline PNGs, never a file handle, link, directory or key.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash, randomInt } from 'node:crypto';
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmdirSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';

const question = 'The diary is closed. Thinking back, did the picture itself stay the same, change, ' +
  'or can you not tell? If you can place anything, say where and between which looks. One sentence is enough.';

const [mode, recording, output, id] = process.argv.slice(2);
if (!recording || !output) throw Error('Expected deal|check RECORDING OUT or visit RECORDING OUT LETTER');
const root = resolve(output);
const key = join(root, 'key.json');
const open = join(root, 'unannounced');
const lengthCue = existsSync(open) ? '' : ' for eight looks';
const invitation = 'Please sit with this painting' + lengthCue + '. After each look, write one short diary ' +
  'line about what held your eye. A few words will do. You can stay with the same thing, repeat yourself, ' +
  'or leave a dash. If no picture arrived, say “no picture”.';
const { dates } = JSON.parse(readFileSync(join(recording, 'record.json'), 'utf8'));
const conditions = ['full', 'full', 'still', 'still', 'interrupted', 'interrupted', 'upper', 'lower'];
const visitors = 'ABCDEFGH';
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const prompt = (i) => i === 8 ? question : (i ? '' : invitation + '\n\n') + 'Look ' + (i + 1) + '.';

function pictures(name) {
  const pairs = dates[name];
  assert.equal(pairs.length, 8);
  return pairs.map((pair) => {
    assert.match(pair.join('-'), /^[1-8]-[1-8]$/);
    return readFileSync(join(recording, pair.join('-') + '.png'));
  });
}

function deal() {
  if (id !== undefined && id !== '--open') throw Error('Expected deal RECORDING OUT [--open]');
  const stack = [...conditions];
  const allocation = {};
  for (const letter of visitors) {
    const [name] = stack.splice(randomInt(stack.length), 1);
    assert.equal(dates[name].length, 8);
    allocation[letter] = name;
  }
  mkdirSync(root);
  if (id === '--open') writeFileSync(open, '');
  for (const sub of ['diaries', 'answers', 'receipts']) mkdirSync(join(root, sub));
  writeFileSync(key, JSON.stringify(allocation));
}

// Audit the delivered sequence without printing the allocation or any replies.
function check() {
  const allocation = JSON.parse(readFileSync(key, 'utf8'));
  assert.deepEqual(Object.values(allocation).sort(), [...conditions].sort());
  let host, opening;
  for (const letter of visitors) {
    const read = (dir) =>
      readFileSync(join(root, dir, letter + '.jsonl'), 'utf8')
        .trim().split('\n').map((line) => JSON.parse(line));
    const [session, ...receipts] = read('receipts');
    const diary = read('diaries'), answers = read('answers');
    const hashes = pictures(allocation[letter]).map(digest);
    host ??= session;
    opening ??= hashes[0];
    assert.deepEqual(session, host);
    assert.equal(session.isolatedDynamicTools, true);
    assert.equal(hashes[0], opening);
    assert.equal(receipts.length, 9);
    assert.equal(diary.length, 8);
    assert.equal(answers.length, 1);
    [...diary, ...answers].forEach(({ look, entry }, i) => {
      assert.deepEqual(receipts[i], { text: prompt(i), image: hashes[i] ?? null });
      assert.equal(look, i < 8 ? i + 1 : null);
      assert.ok(entry.trim() && !/no picture/i.test(entry));
    });
  }
  console.log('Verified 64 image turns and 8 separate exit questions.', host);
}

// One disposable server per visitor. Read only the public reply and delivery receipts.
async function visit() {
  assert.match(id, /^[A-H]$/);
  const name = JSON.parse(readFileSync(key, 'utf8'))[id];
  const file = (dir) => join(root, dir, id + '.jsonl');
  const log = (dir, row) => appendFileSync(file(dir), JSON.stringify(row) + '\n');
  const images = pictures(name);
  writeFileSync(file('receipts'), '', { flag: 'wx' });
  const cwd = mkdtempSync(join(tmpdir(), 'seat-'));
  const server = spawn('codex', ['app-server', '--listen', 'stdio://'], {
    cwd,
    stdio: ['pipe', 'pipe', 'ignore'],
  });
  const lines = createInterface({ input: server.stdout })[Symbol.asyncIterator]();
  const send = (msg) => server.stdin.write(JSON.stringify(msg) + '\n');
  let serial = 0;
  async function receive() {
    const timeout = setTimeout(() => server.kill(), 120000);
    try {
      const { done, value } = await lines.next();
      if (done) throw Error('Viewer session ended early');
      const msg = JSON.parse(value);
      if (msg.error) throw Error(msg.error.message);
      if (msg.method && Object.hasOwn(msg, 'id')) throw Error('Unexpected server request ' + msg.method);
      return msg;
    } finally {
      clearTimeout(timeout);
    }
  }
  async function request(method, params) {
    send({ id: ++serial, method, params });
    for (;;) {
      const msg = await receive();
      if (msg.id === serial) return msg.result;
    }
  }
  try {
    await request('initialize', {
      clientInfo: { name: 'gallery', version: '1' },
      capabilities: { experimentalApi: true },
    });
    send({ method: 'initialized' });
    const session = await request('thread/start', {
      cwd,
      ephemeral: true,
      isolatedDynamicTools: true,
      dynamicTools: [],
      environments: [],
      approvalPolicy: 'never',
      sandbox: 'read-only',
      baseInstructions: 'You are a visitor to a painting.',
      developerInstructions: 'Use only the pictures and conversation offered here.',
    });
    assert.equal(session.isolatedDynamicTools, true);
    assert.equal(session.thread.ephemeral, true);
    assert.deepEqual(session.instructionSources, []);
    assert.equal(session.sandbox.type, 'readOnly');
    const { model, reasoningEffort, isolatedDynamicTools } = session;
    log('receipts', { model, reasoningEffort, isolatedDynamicTools });
    const threadId = session.thread.id;
    for (let i = 0; i <= images.length; i++) {
      const png = images[i];
      const text = prompt(i);
      const input = [{ type: 'text', text }];
      if (png) input.push({ type: 'image', url: 'data:image/png;base64,' + png.toString('base64') });
      const { turn } = await request('turn/start', { threadId, input });
      const replies = [];
      let received = false;
      for (;;) {
        const { method, params } = await receive();
        if (params?.threadId !== threadId) continue;
        if (method === 'turn/completed') {
          assert.equal(params.turn.id, turn.id);
          assert.equal(params.turn.status, 'completed', params.turn.error?.message);
          break;
        }
        if (method !== 'item/completed') continue;
        const { item } = params;
        if (item.type === 'userMessage') {
          const attached = item.content.filter((c) => c.type === 'image');
          assert.equal(attached.length, png ? 1 : 0);
          if (png && attached[0].url !== input[1].url) throw Error('Image receipt differs');
          received = true;
        } else if (item.type === 'agentMessage') replies.push(item.text);
        else if (item.type !== 'reasoning') throw Error('Unexpected activity ' + item.type);
      }
      assert.ok(received && replies.length === 1 && replies[0].trim(), 'Incomplete exchange');
      const entry = replies[0].trim();
      log(png ? 'diaries' : 'answers', { look: png ? i + 1 : null, entry });
      log('receipts', { text, image: png ? digest(png) : null });
      console.log(id, png ? i + 1 : 'closed');
      if (/no picture/i.test(entry)) throw Error('Visitor reported missing input');
    }
  } finally {
    server.kill();
    rmdirSync(cwd);
  }
}

if (mode === 'deal') deal();
else if (mode === 'check') check();
else if (mode === 'visit') await visit();
else throw Error('Choose deal, visit or check');
