import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
} from 'firebase-admin/app';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FirebaseService } from './firebase.service.js';

vi.mock('firebase-admin/app', () => ({
  applicationDefault: vi.fn(() => 'application-default'),
  cert: vi.fn((serviceAccount) => serviceAccount),
  getApps: vi.fn(() => []),
  initializeApp: vi.fn(),
}));

describe('FirebaseService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getApps).mockReturnValue([]);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('initializes with service-account values and expands escaped newlines', () => {
    vi.stubEnv('FIREBASE_PROJECT_ID', 'test-project');
    vi.stubEnv(
      'FIREBASE_CLIENT_EMAIL',
      'firebase@test-project.iam.gserviceaccount.com',
    );
    vi.stubEnv('FIREBASE_PRIVATE_KEY', 'private\\nkey');

    new FirebaseService().onModuleInit();

    expect(cert).toHaveBeenCalledWith({
      projectId: 'test-project',
      clientEmail: 'firebase@test-project.iam.gserviceaccount.com',
      privateKey: 'private\nkey',
    });
    expect(initializeApp).toHaveBeenCalledWith({
      credential: {
        projectId: 'test-project',
        clientEmail: 'firebase@test-project.iam.gserviceaccount.com',
        privateKey: 'private\nkey',
      },
    });
    expect(applicationDefault).not.toHaveBeenCalled();
  });

  it('rejects partially configured service-account credentials', () => {
    vi.stubEnv('FIREBASE_PROJECT_ID', 'test-project');

    expect(() => new FirebaseService().onModuleInit()).toThrow(
      'FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY must be configured together',
    );
    expect(initializeApp).not.toHaveBeenCalled();
  });

  it('uses application default credentials when no service-account values are set', () => {
    new FirebaseService().onModuleInit();

    expect(applicationDefault).toHaveBeenCalledOnce();
    expect(initializeApp).toHaveBeenCalledWith({
      credential: 'application-default',
    });
  });
});
