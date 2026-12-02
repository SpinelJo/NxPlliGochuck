# PLAVE CONCERT · OUR SEAT MAP

고척 스카이돔 콘서트 참석자들이 첫콘/중콘/막콘별 구역을 공유하는 웹 프로젝트입니다.

## 현재 포함된 기능
- 공개 좌석 지도 화면 (`index.html`)
- 첫콘 / 중콘 / 막콘 전환
- 참석자 검색 및 선택 강조
- 흑백 고척돔 지도와 컬러 마커
- 관리자 참석자 등록 / 수정 / 삭제 (`admin.html`)
- 15명 제한, 15개 고정 컬러, 중복 컬러 방지
- Supabase 연동 코드 및 RLS SQL 초안

## 로컬 미리보기
프로젝트 폴더에서 간단한 정적 서버를 실행하세요.

```bash
python -m http.server 8000
```

브라우저에서 `http://localhost:8000` 접속.

## 데모 저장 모드와 실제 공개 운영의 차이
초기 상태에서는 Supabase 설정이 비어 있어 브라우저 localStorage에만 데이터가 저장됩니다. 이 모드는 화면 테스트용이며, 입력한 데이터는 해당 브라우저에만 보이고 다른 방문자에게 공유되지 않습니다.

## GitHub Pages + Supabase 공개 운영 설정
1. GitHub에 이 폴더를 저장소로 올리고 Pages를 활성화합니다.
2. Supabase 프로젝트를 생성합니다.
3. Supabase SQL Editor에서 `supabase-schema.sql`을 실행합니다.
4. Supabase Authentication에서 관리자 이메일 계정을 생성합니다.
5. 해당 계정의 UUID를 확인해 SQL 파일 마지막 안내의 `admin_users` 등록 쿼리를 실행합니다.
6. `js/config.js`의 `SUPABASE_URL`, `SUPABASE_ANON_KEY`에 프로젝트 URL과 anon/public key를 입력합니다. anon key는 공개 클라이언트용 키이며, service_role 키는 절대 넣지 마세요.
7. GitHub Pages에 배포 후 공개 URL을 공유합니다.

## 참고
- 좌석 지도는 제공된 참고 이미지를 바탕으로 만든 흑백 지도입니다.
- 마커 좌표는 구역 중심의 초기 근사값입니다. 실제 사용 전 화면에서 원본 좌석도와 대조해 미세 조정해야 합니다.
- 구역 표기만 저장하며 개별 좌석 번호는 저장하지 않습니다.
- 관리자 페이지는 실제 Supabase 인증을 연결한 뒤에만 안전한 운영이 가능합니다.
