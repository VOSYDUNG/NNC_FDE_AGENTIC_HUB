# QA SUMMARY — Bài 11–13 Recovery Package

## Test run before packaging

- Web TypeScript: PASS
- Web unit tests: 2/2 PASS
- Course API syntax check: PASS
- Course API unit tests: 3/3 PASS
- Vite production build: PASS
- Bài 13 static form contract: PASS
  - `<form>` present
  - `method="POST"`
  - `name="ho_ten"`
  - `name="email"`
  - `name="dien_thoai"`
  - submit text `Đăng ký`

## Not executed in this environment

- Firebase live deploy
- Docker image build
- SMTP delivery
- Telegram delivery
- ABS grader submission

These require the user's Firebase session and local-only credentials.
