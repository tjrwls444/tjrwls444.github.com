/** @type {const} */
export const WEDDING_CONFIG = {
  groom: {
    name: "김석진",
    shortName: "석진",
    role: "신랑",
    parentsLabel: "김○○ · 이○○의 장남",
    bio: "서로의 하루를 나누며 함께 걸어온 시간이, 이제는 평생의 약속이 됩니다. 앞으로의 순간을 진심으로 살아가겠습니다.",
    image: "/images/couple/진_4x5.jpg",
  },
  bride: {
    name: "이세희",
    shortName: "세희",
    role: "신부",
    parentsLabel: "이○○ · 박○○의 차녀",
    bio: "웃음이 많은 사람과 나눌 내일이 기다려집니다. 소중한 분들 앞에서 새로운 시작을 알리고 싶습니다.",
    image: "/images/couple/4X5_세희.jpg",
  },
  /** 연락하기 모달 — phone은 나중에 실제 번호로 교체 */
  contacts: {
    groom: {
      title: "[신랑측]",
      people: [
        { relation: "신랑", name: "김석진", phone: "010-0000-0001" },
        { relation: "신랑 아버님", name: "김○○", phone: "010-0000-0002" },
        { relation: "신랑 어머님", name: "이○○", phone: "010-0000-0003" },
      ],
    },
    bride: {
      title: "[신부측]",
      people: [
        { relation: "신부", name: "이세희", phone: "010-0000-0004" },
        { relation: "신부 아버님", name: "이○○", phone: "010-0000-0005" },
        { relation: "신부 어머님", name: "박○○", phone: "010-0000-0006" },
      ],
    },
  },
  ceremonyAt: "2027-01-24T14:00:00+09:00",
  venue: {
    name: "서울 ○○호텔 그랜드볼룸",
    address: "서울특별시 중구 ○○로 123",
    /** 지도 임베드용 위·경도 (네이버/카카오 장소 정보에서 확인) */
    lat: 37.48192,
    lng: 126.79847,
    /**
     * 네이버 Dynamic Map Client ID (ncpKeyId)
     * - 비우면 public/js/secrets.js 의 NAVER_MAP_CLIENT_ID 를 사용
     * - secrets.js 가 없으면 정적 지도로 폴백
     */
    naverMapClientId: "",
    /** 있으면 네이버 API 대신 이 이미지를 지도로 표시 */
    mapImage: "",
    naverMapUrl: "https://map.naver.com/p/entry/place/37537597",
    kakaoMapUrl: "https://map.kakao.com/",
    tmapUrl: "https://www.tmap.co.kr/",
  },
  transport: {
    bus: "○○번, ○○번 — ○○정류장 하차 후 도보 5분",
    subway: "○○역 ○번 출구 도보 7분",
    car: '내비게이션: "○○호텔" 또는 주소 검색',
    parking: "호텔 주차장 이용 · 주차 요원의 안내를 받아주세요",
  },
  heroTagline: "Forever begins today",
  /** 첫 로드(인트로) — 이름 아래 문구 (aria / 폴백 텍스트) */
  introTagline: "서로의 가장 좋은 친구로,\n평생을 함께하려 합니다.",
  /** MaruBuri 글리프 SVG (`npm run generate:intro-svg` 로 재생성) */
  introTaglineSvg: "/images/intro-tagline.svg",
  /** 커버 배경 사진 — 이 경로에 파일만 넣으면 첫 화면에 표시됩니다 */
  heroImage: "/images/hero/wedding_arch_1080x1920.jpg",
  heroCaption:
    "We have shared countless smiles and dreams, and now we look forward to beginning this new journey as one. Your presence on this special day would mean the world to us.",
  greetingTitle: "소중한 당신을 초대합니다",
  greeting:
    "서로가 마주 보며 다져온 사랑을\n이제 함께 한곳을 바라보며 걸어가고자 합니다.\n\n소중한 분들을 모시고\n저희의 시작을 알려드립니다.",
  quote: {
    text: "사랑은 서로를 바라보는 것이 아니라\n함께 같은 방향을 바라보는 것입니다.",
    source: "생텍쥐페리",
  },
  parentsIntro:
    "언제나 한결같은 사랑으로 지켜봐 주시고\n아낌없이 응원해 주신 양가 부모님을 소개합니다.",
  parents: {
    groom: { label: "신랑 측", names: "김○○ ♥ 이○○" },
    bride: { label: "신부 측", names: "이○○ ♥ 박○○" },
  },
  stories: [
    {
      title: "처음 함께한 여행",
      body: "처음으로 떠난 짧은 여행에서 나눈 대화와 풍경이 아직도 선명합니다.",
      image: "/images/story/01.jpg",
    },
    {
      title: "일상의 작은 기쁨",
      body: "특별한 날보다, 평범한 하루를 함께 보내는 일이 더 소중해졌습니다.",
      image: "/images/story/02.jpg",
    },
    {
      title: "서로를 선택한 순간",
      body: "힘든 날에도 곁에 있어 주는 사람이라는 확신이 결혼을 결심하게 했습니다.",
      image: "/images/story/03.jpg",
    },
  ],
  interview: [
    {
      q: "결혼식을 앞둔 소감은?",
      a: "설렘이 더 큽니다. 옆에 있는 사람과 평생을 함께할 수 있어 감사합니다.",
    },
    {
      q: "결혼을 결심한 계기는?",
      a: "서로를 믿고 의지할 수 있다는 마음이 자연스럽게 약속으로 이어졌습니다.",
    },
  ],
  /**
   * 갤러리 — thumb(목록) / src(라이트박스 원본)
   * - 첫 로드는 thumb만 받음 → 클릭 시 src 로드
   * - 권장: thumb 480×480 · 40~80KB / src 긴 변 1400~1600 · 200~400KB
   */
  gallery: [
    { thumb: "/images/gallery/thumbs/01.jpg", src: "/images/gallery/01.jpg" },
    { thumb: "/images/gallery/thumbs/02.jpg", src: "/images/gallery/02.jpg" },
    { thumb: "/images/gallery/thumbs/03.jpg", src: "/images/gallery/03.jpg" },
    { thumb: "/images/gallery/thumbs/04.jpg", src: "/images/gallery/04.jpg" },
    { thumb: "/images/gallery/thumbs/05.jpg", src: "/images/gallery/05.jpg" },
    { thumb: "/images/gallery/thumbs/06.jpg", src: "/images/gallery/06.jpg" },
    { thumb: "/images/gallery/thumbs/07.jpg", src: "/images/gallery/07.jpg" },
    { thumb: "/images/gallery/thumbs/08.jpg", src: "/images/gallery/08.jpg" },
    { thumb: "/images/gallery/thumbs/09.jpg", src: "/images/gallery/09.jpg" },
    { thumb: "/images/gallery/thumbs/10.jpg", src: "/images/gallery/10.jpg" },
    { thumb: "/images/gallery/thumbs/11.jpg", src: "/images/gallery/11.jpg" },
    { thumb: "/images/gallery/thumbs/12.jpg", src: "/images/gallery/12.jpg" },
    { thumb: "/images/gallery/thumbs/13.jpg", src: "/images/gallery/13.jpg" },
    { thumb: "/images/gallery/thumbs/14.jpg", src: "/images/gallery/14.jpg" },
    { thumb: "/images/gallery/thumbs/15.jpg", src: "/images/gallery/15.jpg" },
    { thumb: "/images/gallery/thumbs/16.jpg", src: "/images/gallery/16.jpg" },
    { thumb: "/images/gallery/thumbs/17.jpg", src: "/images/gallery/17.jpg" },
    { thumb: "/images/gallery/thumbs/18.jpg", src: "/images/gallery/18.jpg" },
    { thumb: "/images/gallery/thumbs/19.jpg", src: "/images/gallery/19.jpg" },
    { thumb: "/images/gallery/thumbs/20.jpg", src: "/images/gallery/20.jpg" },
    { thumb: "/images/gallery/thumbs/21.jpg", src: "/images/gallery/21.jpg" },
    { thumb: "/images/gallery/thumbs/22.jpg", src: "/images/gallery/22.jpg" },
    { thumb: "/images/gallery/thumbs/23.jpg", src: "/images/gallery/23.jpg" },
    { thumb: "/images/gallery/thumbs/24.jpg", src: "/images/gallery/24.jpg" },
    { thumb: "/images/gallery/thumbs/25.jpg", src: "/images/gallery/25.jpg" },
    { thumb: "/images/gallery/thumbs/26.jpg", src: "/images/gallery/26.jpg" },
    { thumb: "/images/gallery/thumbs/27.jpg", src: "/images/gallery/27.png" },
    { thumb: "/images/gallery/thumbs/28.jpg", src: "/images/gallery/28.jpg" },
    { thumb: "/images/gallery/thumbs/29.jpg", src: "/images/gallery/29.jpg" },
  ],
  galleryPreviewCount: 6,
  videoUrl: "",
  liveUrl: "",
  accounts: {
    groom: [
      {
        relation: "신랑",
        holder: "김석진",
        bank: "○○은행",
        number: "000-000-000000",
        /** 카카오페이 코드송금 링크 (없으면 버튼 숨김) — https://qr.kakaopay.com/... */
        kakaoPayUrl: "",
      },
      {
        relation: "아버님",
        holder: "김○○",
        bank: "○○은행",
        number: "111-111-111111",
      },
      {
        relation: "어머님",
        holder: "이○○",
        bank: "○○은행",
        number: "222-222-222222",
      },
    ],
    bride: [
      {
        relation: "신부",
        holder: "이세희",
        bank: "○○은행",
        number: "333-333-333333",
        kakaoPayUrl: "",
      },
      {
        relation: "아버님",
        holder: "이○○",
        bank: "○○은행",
        number: "444-444-444444",
      },
      {
        relation: "어머님",
        holder: "박○○",
        bank: "○○은행",
        number: "555-555-555555",
      },
    ],
  },
  infoTabs: [
    {
      id: "photo",
      label: "포토부스",
      title: "포토부스",
      body: "포토부스가 마련되어 있으니 기념사진을 남겨 주세요.",
    },
    {
      id: "meal",
      label: "식사 안내",
      title: "식사 안내",
      body: "예식 후 식권을 지참하여 안내된 연회장에서 식사를 이용해 주세요.",
    },
    {
      id: "party",
      label: "피로연 안내",
      title: "피로연 안내",
      body: "가족·친지분들을 위한 피로연이 예정되어 있습니다.",
    },
  ],
  closing:
    "작은 인연이 저희를 연인으로 만들었고\n오늘, 그 인연으로 하나가 됩니다.\n오셔서 지켜봐 주시고 축하해 주십시오.",
  /**
   * Web Share API용 (기기 공유 시트)
   * 카카오톡 링크 미리보기(썸네일/설명)는 index.html 의 og:* 메타를 수정하세요.
   */
  share: {
    title: "석진 ♥ 세희 결혼합니다",
    text: "서로의 가장 좋은 친구로, 평생을 함께하려 합니다.",
  },
  bgmSrc: "/audio/bgm.mp3",
  sections: [
    { id: "cover", label: "커버" },
    { id: "invite", label: "초대" },
    { id: "quote", label: "인용" },
    { id: "couple", label: "소개" },
    { id: "parents", label: "혼주" },
    { id: "story", label: "이야기" },
    { id: "interview", label: "인터뷰" },
    { id: "calendar", label: "일정" },
    { id: "location", label: "장소" },
    { id: "gallery", label: "갤러리" },
    { id: "video", label: "영상" },
    { id: "live", label: "생중계" },
    { id: "account", label: "마음" },
    { id: "info", label: "안내" },
    { id: "closing", label: "공유" },
  ],
};
