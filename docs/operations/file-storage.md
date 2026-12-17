# File storage (sheet music uploads)

Singers can upload sheet music as PDF, MusicXML or MIDI, up to 10 MB a file. Files live in a private Neon Object Storage bucket (S3-compatible). Audio and video are always links, to stay within the free plan's transfer.

Uploads are optional. Until the variables below are set, the song page says uploads aren't set up and offers links instead.

## How it works

- The browser asks the app for a presigned POST (`requestUploadAction`). The app checks the file type and size first.
- The browser sends the file straight to the bucket, so files never pass through a Vercel function. Vercel functions accept at most 4.5 MB per request. The signature only accepts that one key, that content type and 1 byte to 10 MB.
- The app then checks the stored object's size and records it as a material (`finishUploadAction`).
- Downloads go through `/api/materials/<id>`. It needs a signed-in user and redirects to a link that works for 5 minutes.
- Keys look like `songs/<song id>/<random>-<file name>`. Removing a material deletes its file.

## Setting it up

1. In the Neon console, create a bucket in the project, for example `sheet-music`. Keep it private. Buckets made in Neon allow uploads from any origin (CORS), which the direct upload needs. A bucket made through the S3 API needs a CORS rule added with `PutBucketCors`.
2. Get the project's storage credentials, for example with `neon env pull`. They are `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3` and `AWS_REGION`.
3. In Vercel, add those four plus `AWS_S3_BUCKET` (the bucket name), for Production and Preview.
4. Redeploy. `npm run env:check` fails the build if only some of the five are set.

Neon buckets are branch-scoped: a preview branch sees the files that existed when it was created, and its uploads stay on that branch.
