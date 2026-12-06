/**
 * 이 파일을 복사해서 secrets.js 로 만든 뒤 Client ID를 넣으세요.
 *
 *   copy secrets.example.js → secrets.js
 *
 * 실제 키는 secrets.js 에 넣고 git에 포함합니다 (ArgoCD 배포용).
 *
 * 네이버 클라우드 콘솔:
 *   AI·NAVER API → Application → 인증 정보 → Client ID
 *
 * Web 서비스 URL (중요: 포트/경로/* 넣으면 인증 실패함)
 *   http://localhost
 *   http://127.0.0.1
 *   https://wedding.honbabzone.com
 *
 * 잘못된 예:
 *   http://localhost:4173/*
 *   http://localhost:4173/
 */
export const NAVER_MAP_CLIENT_ID = "여기에_Client_ID_입력";
