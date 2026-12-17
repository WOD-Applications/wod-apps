import test from 'node:test';
import assert from 'node:assert/strict';
import { finalizeRecording } from '../src/finalizeRecording.ts';

test('saves a finalized video after permission is granted', async () => {
  const saved = [];
  const status = await finalizeRecording({
    recording: Promise.resolve({ uri: 'file:///video.mp4' }),
    requestGalleryPermission: async () => ({ granted: true }),
    saveToGallery: async (uri) => { saved.push(uri); },
  });
  assert.equal(status, 'saved');
  assert.deepEqual(saved, ['file:///video.mp4']);
});

test('does not save when gallery permission is denied', async () => {
  let saved = false;
  const status = await finalizeRecording({
    recording: Promise.resolve({ uri: 'file:///video.mp4' }),
    requestGalleryPermission: async () => ({ granted: false }),
    saveToGallery: async () => { saved = true; },
  });
  assert.equal(status, 'galleryDenied');
  assert.equal(saved, false);
});

test('missing or rejected recordings do not request gallery access', async () => {
  for (const recording of [() => null, () => Promise.resolve(undefined), () => Promise.resolve({ uri: '' }), () => Promise.reject(new Error('recording failed'))]) {
    let permissionRequested = false;
    let saved = false;
    const status = await finalizeRecording({
      recording: recording(),
      requestGalleryPermission: async () => { permissionRequested = true; return { granted: true }; },
      saveToGallery: async () => { saved = true; },
    });
    assert.equal(status, 'saveError');
    assert.equal(permissionRequested, false);
    assert.equal(saved, false);
  }
});

test('permission and save failures report an error', async () => {
  for (const failure of ['permission', 'save']) {
    const status = await finalizeRecording({
      recording: Promise.resolve({ uri: 'file:///video.mp4' }),
      requestGalleryPermission: async () => {
        if (failure === 'permission') throw new Error('permission failed');
        return { granted: true };
      },
      saveToGallery: async () => { throw new Error('save failed'); },
    });
    assert.equal(status, 'saveError');
  }
});
