import { describe, expect, it } from 'vitest';

import { realAccountsRefusal, seedRefusal } from './guard';

const hosted = 'postgresql://u:p@ep-example.us-east-2.aws.neon.tech/Doulisha';
const local = 'postgres://postgres:postgres@db.localtest.me:5432/Doulisha';

describe('seedRefusal (F-02)', () => {
  it('always refuses production', () => {
    expect(seedRefusal({ url: hosted, branch: 'production', vercelEnv: undefined })).toBeTruthy();
    expect(seedRefusal({ url: hosted, branch: 'dev', vercelEnv: 'production' })).toBeTruthy();
  });

  it('refuses a hosted database without a branch name', () => {
    expect(seedRefusal({ url: hosted, branch: undefined, vercelEnv: undefined })).toBeTruthy();
    expect(seedRefusal({ url: 'not a url', branch: '', vercelEnv: undefined })).toBeTruthy();
  });

  it('allows the Docker database and named branches', () => {
    expect(seedRefusal({ url: local, branch: undefined, vercelEnv: undefined })).toBeNull();
    expect(seedRefusal({ url: hosted, branch: 'dev', vercelEnv: undefined })).toBeNull();
  });
});

describe('realAccountsRefusal', () => {
  const demo = ['yasmine.ayari@example.tn', 'guest-hana@guest.doulisha.invalid'];

  it('protects accounts that are not demo data on a hosted database', () => {
    expect(realAccountsRefusal(hosted, demo, false)).toBeNull();
    expect(realAccountsRefusal(hosted, [...demo, 'someone@mail.test'], false)).toContain('1');
    expect(realAccountsRefusal(hosted, ['someone@mail.test'], true)).toBeNull();
    expect(realAccountsRefusal(local, ['someone@mail.test'], false)).toBeNull();
  });
});
