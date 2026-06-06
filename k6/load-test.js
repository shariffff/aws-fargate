import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'http://localhost';
const ITERATIONS = __ENV.ITERATIONS || '200000';
const BCRYPT_ROUNDS = __ENV.BCRYPT_ROUNDS || '10';

const serverDuration = new Trend('server_duration_ms', true);

export const options = {
  scenarios: {
    ramp: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 10 },
        { duration: '1m', target: 50 },
        { duration: '1m', target: 100 },
        { duration: '30s', target: 0 },
      ],
      gracefulRampDown: '10s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<2000'],
  },
};

export default function () {
  const url = `${BASE_URL}/expensive?iterations=${ITERATIONS}&bcrypt=${BCRYPT_ROUNDS}`;
  const res = http.get(url, {
    headers: { Accept: 'application/json' },
    tags: { endpoint: 'expensive' },
  });

  const ok = check(res, {
    'status is 200': (r) => r.status === 200,
    'has hash': (r) => r.json('hash') !== undefined,
  });

  if (ok && res.json('duration_ms') !== undefined) {
    serverDuration.add(res.json('duration_ms'));
  }

  sleep(1);
}
