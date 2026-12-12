// Offline tests for the destructive route fence.
//
// The fence used to require a loopback socket AND a loopback Host, which made the
// delete action answer 403 on any install served over a LAN address or a tunnel
// while every other feature worked (issue #8). It now follows the same rule the
// DSH connection service applies: loopback, the socket's own bind address, or a
// declared trustedHosts authority - and keeps Origin equality as the CSRF fence.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { internals } from '../src/index.js'

const { guard, isAcceptableHost, matchesTrustedHost, resolveTrustedHosts } = internals

/** A response double that records what the handler wrote. */
function response() {
  return {
    status: null,
    body: null,
    writeHead(status) { this.status = status },
    end(payload) { this.body = payload === undefined ? null : String(payload) },
  }
}

/** A request double; omit origin to model a non-browser client. */
function request({ remote = '127.0.0.1', local = '127.0.0.1', host = 'localhost:3080', origin } = {}) {
  const headers = { host }
  if (origin !== undefined) headers.origin = origin
  return { socket: { remoteAddress: remote, localAddress: local }, headers }
}

const LAN_IP = '203.0.113.20'  // RFC 5737 TEST-NET-3: reserved for documentation

// --- host acceptance ---------------------------------------------------------

test('loopback hosts are accepted regardless of the socket', () => {
  for (const host of ['localhost:3080', '127.0.0.1:3080', '[::1]:3080']) {
    assert.equal(isAcceptableHost(host, { localAddress: LAN_IP }, []), true, host)
  }
})

test('the socket bind address is accepted, so --host <lan-ip> works', () => {
  // This is the case issue #8 hit: the listener binds a LAN address and the browser
  // talks to that same address, so Host equals localAddress.
  assert.equal(isAcceptableHost(LAN_IP + ':3080', { localAddress: LAN_IP }, []), true)
  // An IPv4 client reaching an IPv6 socket, and vice versa.
  assert.equal(isAcceptableHost(LAN_IP + ':3080', { localAddress: '::ffff:' + LAN_IP }, []), true)
})

test('declared trustedHosts are accepted, with and without a port', () => {
  assert.equal(matchesTrustedHost('dsh.example.com', 'dsh.example.com:3080', ['dsh.example.com']), true)
  assert.equal(matchesTrustedHost('dsh.example.com', 'dsh.example.com:3080', ['dsh.example.com:3080']), true)
  assert.equal(matchesTrustedHost('dsh.example.com', 'dsh.example.com:9999', ['dsh.example.com:3080']), false,
    'a port-qualified entry must match the whole authority')
  assert.equal(isAcceptableHost('dsh.example.com:3080', { localAddress: LAN_IP }, ['dsh.example.com']), true)
})

test('an unknown host is refused', () => {
  assert.equal(isAcceptableHost('evil.example.com:3080', { localAddress: LAN_IP }, []), false)
  assert.equal(isAcceptableHost('', { localAddress: LAN_IP }, []), false)
  assert.equal(isAcceptableHost(undefined, { localAddress: LAN_IP }, []), false)
})

test('the port is not part of the loopback decision', () => {
  assert.equal(isAcceptableHost('localhost:1234', { localAddress: LAN_IP }, []), true)
})

// --- the guard ---------------------------------------------------------------

test('a browser on the LAN gets through when Origin matches Host', () => {
  const res = response()
  const req = request({ remote: LAN_IP, local: LAN_IP, host: LAN_IP + ':3080', origin: 'http://' + LAN_IP + ':3080' })
  assert.equal(guard(req, res, []), true, 'the case from issue #8')
  assert.equal(res.status, null, 'nothing was written')
})

test('a browser whose Origin names another site is refused', () => {
  const res = response()
  const req = request({ host: LAN_IP + ':3080', local: LAN_IP, remote: LAN_IP, origin: 'http://evil.example.com' })
  assert.equal(guard(req, res, []), false)
  assert.equal(res.status, 403)
  assert.match(res.body, /cross-origin/)
})

test('a malformed Origin is refused rather than ignored', () => {
  const res = response()
  const req = request({ host: LAN_IP + ':3080', local: LAN_IP, remote: LAN_IP, origin: 'not a url' })
  assert.equal(guard(req, res, []), false)
  assert.match(res.body, /cross-origin/)
})

test('a non-browser client is allowed from loopback, refused from elsewhere', () => {
  const local = request({ remote: '127.0.0.1' })
  assert.equal(guard(local, response(), []), true, 'curl on the same machine still works')

  const res = response()
  const remote = request({ remote: LAN_IP, local: LAN_IP, host: LAN_IP + ':3080' })
  assert.equal(guard(remote, res, []), false, 'a LAN script must not delete silently')
  assert.equal(res.status, 403)
  assert.match(res.body, /local origin required/)
})

test('an unknown Host is refused before anything else', () => {
  const res = response()
  const req = request({ remote: LAN_IP, local: LAN_IP, host: 'evil.example.com', origin: 'http://evil.example.com' })
  assert.equal(guard(req, res, []), false)
  assert.match(res.body, /unexpected host/)
})

test('a host with no connection service yields an empty trustedHosts list', () => {
  assert.deepEqual(resolveTrustedHosts({ get: () => { throw new Error('no service') } }), [])
  assert.deepEqual(resolveTrustedHosts({ get: () => null }), [])
  assert.deepEqual(resolveTrustedHosts({ get: () => ({ trustedHosts: ['a.test'] }) }), ['a.test'])
  assert.deepEqual(resolveTrustedHosts({}), [])
})
