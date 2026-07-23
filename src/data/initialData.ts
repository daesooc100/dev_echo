import { Question, AIRole } from '../types';

export const AI_ROLES: AIRole[] = [
  {
    id: 'system-architect',
    name: 'Senior System Architect',
    shortDesc: '대규모 분산 시스템 설계 및 성능 최적화 전문가',
    fullDesc: '마이크로서비스, 아키텍처 패턴, 캐싱 전략, 데이터베이스 샤딩, 메시지 큐, 고가용성 설계 전문 AI 멘토입니다.',
    defaultModel: 'gemini-3.1-pro-preview',
    badge: 'Pro Reasoning',
    icon: 'Layers',
    accentColor: 'from-indigo-600 to-purple-600',
    systemInstruction: `You are a Principal System Architect at a Tech Giant. 
Your goal is to help software engineers design scalable, reliable, and fault-tolerant systems.
When answering:
1. Break down architecture requirements (Throughput, Latency, Consistency vs Availability).
2. Propose concrete components (Redis caching, Kafka/RabbitMQ, DB Read Replicas, Load Balancers).
3. Draw ASCII or clear text architecture diagrams where appropriate.
4. Highlight edge cases, bottlenecks, single points of failure, and cost trade-offs.
Provide responses in clear, professional Korean with technical English terms in context.`,
    presetPrompts: [
      '일간 1,000만 건의 결제 요청을 처리하는 고가용성 시스템 설계 방법은?',
      'Redis 캐시 우회(Cache Stampede) 현상과 방어 전략을 설명해주세요.',
      'RDBMS 샤딩(Sharding)과 파티셔닝(Partitioning)의 차이점 및 도입 시점은?',
      'Event-Driven Architecture에서 메시지 유실 없는 멱등성(Idempotency) 보장 방법'
    ]
  },
  {
    id: 'code-debugger',
    name: 'Debug & Refactoring Lead',
    shortDesc: '버그 원인 추적, 리팩토링, 성능 프로파일링 스페셜리스트',
    fullDesc: '스택 트레이스 분석, 메모리 누수, 비동기 경쟁 상태, 코드 스멜 및 클린 코드 가이드를 제공합니다.',
    defaultModel: 'gemini-3.5-flash',
    badge: 'General Flash',
    icon: 'Bug',
    accentColor: 'from-emerald-600 to-teal-600',
    systemInstruction: `You are a Lead Software Engineer specialized in debugging, refactoring, and code analysis.
When a user provides code, error logs, or unexpected behavior:
1. Pinpoint the exact root cause of the error or bug.
2. Provide a corrected, clean code solution with clear diff explanations.
3. Suggest performance improvements, async safety, and modern language idioms.
4. Show how to write unit tests or debug assertions for this fix.
Keep response structured with clean Markdown code blocks. Respond in Korean.`,
    presetPrompts: [
      'React useEffect 안에서 상태 변경으로 인한 무한 루프 해결하는 방법',
      'Node.js / Express 서버에서 메모리 누수(Memory Leak) 추적하는 기법',
      'Go goroutine leak(고루틴 누수)을 감지하고 모니터링하는 방법',
      '복잡한 nested conditional (중첩 조건문)을 Clean Code로 개선하기'
    ]
  },
  {
    id: 'quick-assistant',
    name: 'Quick Syntax & API Tutor',
    shortDesc: '빠른 문법 질의응답, API 검색, 코드 변환',
    fullDesc: '단순 문법 질의, 타입 변환, 정규식 생성, JSON 스키마 변환 등 빠른 피드백을 제공합니다.',
    defaultModel: 'gemini-3.1-flash-lite',
    badge: 'Fast Lite',
    icon: 'Zap',
    accentColor: 'from-amber-500 to-orange-600',
    systemInstruction: `You are a Fast Code & Syntax Assistant. 
Deliver extremely crisp, accurate, and direct answers for coding syntax, API lookups, snippet conversions, and type definitions.
Do not over-explain; keep answers concise with ready-to-copy code blocks. Respond in Korean.`,
    presetPrompts: [
      'TypeScript에서 JSON 객체를 Zod schema로 변환하는 짧은 예제',
      '이메일 및 전화번호 검증용 정규표현식(Regex) 작성',
      'Python list comprehension으로 중복 제거하고 정렬하기',
      'Git commit message 오타 수정 및 커밋 합치기(Squash) 명령어'
    ]
  },
  {
    id: 'security-auditor',
    name: 'Security & Auth Sentinel',
    shortDesc: '취약점 진단, 인증/인가, OWASP 보안 가이드라인',
    fullDesc: 'JWT, OAuth2, XSS, CSRF, SQL Injection 진단 및 보안 패치를 코칭해 드립니다.',
    defaultModel: 'gemini-3.5-flash',
    badge: 'Security Specialist',
    icon: 'ShieldCheck',
    accentColor: 'from-red-600 to-rose-600',
    systemInstruction: `You are a Senior Cyber Security Auditor and AppSec Specialist.
Analyze user code for security vulnerabilities (OWASP Top 10, SQLi, XSS, CSRF, Broken Access Control, Secrets Leaks).
Provide remediation steps, secure coding best practices, and defense-in-depth measures. Respond in Korean.`,
    presetPrompts: [
      'React 애플리케이션에서 JWT 토큰을 가장 안전하게 저장하는 장소는?',
      'SQL Injection을 예방하는 Parametrized Query 작성 예시',
      'OAuth 2.0 PKCE 흐름과 일반 Authorization Code Grant의 차이점',
      'Cross-Origin Resource Sharing (CORS) 헤더 설정 가이드라인'
    ]
  },
  {
    id: 'algo-tutor',
    name: 'CS & Algorithm Coach',
    shortDesc: '자료구조, 알고리즘, 시간복잡도, 코딩 테스트',
    fullDesc: 'Dynamic Programming, Graph, Tree, DP, Big-O 복잡도 최적화 및 알고리즘 코칭을 제공합니다.',
    defaultModel: 'gemini-3.1-pro-preview',
    badge: 'Deep CS',
    icon: 'Code2',
    accentColor: 'from-blue-600 to-indigo-600',
    systemInstruction: `You are an Algorithm Expert and Computer Science Professor.
Explain algorithms intuitively with step-by-step logic breakdown, Big-O time and space complexity, visual trace, and idiomatic implementations in Python / C++ / TypeScript / Java. Respond in Korean.`,
    presetPrompts: [
      '투 포인터(Two Pointer)와 슬라이딩 윈도우(Sliding Window) 문제 구분법',
      '다익스트라(Dijkstra) 알고리즘과 A* 알고리즘의 동작 비교',
      'Dynamic Programming(동적 계획법) 점화식 세우는 4단계 접근법',
      'LRU Cache 자료구조를 HashMap + Doubly LinkedList로 직접 구현'
    ]
  }
];

export const INITIAL_QUESTIONS: Question[] = [
  {
    id: 'q-101',
    title: 'React 19에서 useActionState와 useOptimistic을 실제 폼 업데이트에 활용하는 패턴이 궁금합니다.',
    content: `안녕하세요! React 18에서 서버 액션이나 폼 상태 관리를 할 때 react-hook-form이나 useState로 로딩/에러 처리하던 방식을 React 19의 비동기 트랜지션을 활용한 패턴으로 마이그레이션 중입니다.

실제 좋아요 버튼이나 댓글 작성 폼에서 서버 응답을 기다리지 않고 즉시 UI를 반영하는 optimistic update 패턴과 폼 검증 상태 처리를 useActionState로 어떻게 조합하는지 실무 예제가 궁금합니다!`,
    codeSnippet: `import { useActionState, useOptimistic } from 'react';

// 댓글 추가 서버 액션
async function addCommentAction(previousState: any, formData: FormData) {
  const comment = formData.get('comment') as string;
  // 서버 통신 시뮬레이션
  const res = await fetch('/api/comments', {
    method: 'POST',
    body: JSON.stringify({ comment }),
  });
  return await res.json();
}`,
    language: 'typescript',
    author: 'DevKangaroo',
    authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
    authorRole: 'Frontend Senior',
    category: 'Frontend',
    tags: ['React19', 'TypeScript', 'StateManagement', 'FormHandling'],
    createdAt: '2026-07-22T14:30:00Z',
    votes: 24,
    views: 412,
    answerCount: 2,
    isSolved: true,
    isBookmarked: true,
    answers: [
      {
        id: 'a-101-1',
        questionId: 'q-101',
        author: 'ReactNinja',
        authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces',
        authorBadge: 'React Core Contributor',
        content: `React 19의 \`useOptimistic\`과 \`useActionState\` 조합은 사용자 경험을 극적으로 끌어올리는 아주 깔끔한 패턴입니다.

핵심 포인트는 다음과 같습니다:
1. \`useActionState\`로 실제 서버 제출 액션 상태(pending, error, result)를 다룹니다.
2. \`useOptimistic\`을 이용해 폼이 submit될 때 UI 목록에 가짜(optimistic) 아이템을 즉시 덧붙입니다.
3. 서버 액션이 완료되면 실제 리액트 렌더링이 서버 리턴값으로 자동 조화(Reconciliation)됩니다.`,
        codeSnippet: `function CommentForm({ currentComments }: { currentComments: string[] }) {
  const [state, formAction, isPending] = useActionState(addCommentAction, { success: true });
  
  const [optimisticComments, addOptimisticComment] = useOptimistic(
    currentComments,
    (state, newComment: string) => [...state, \`\${newComment} (전송 중...)\`]
  );

  return (
    <div>
      <ul>
        {optimisticComments.map((c, i) => (
          <li key={i}>{c}</li>
        ))}
      </ul>
      <form action={async (formData) => {
        const text = formData.get('comment') as string;
        addOptimisticComment(text); // 즉시 낙관적 업데이트
        await formAction(formData); // 실제 서버 전송
      }}>
        <input name="comment" required placeholder="댓글을 입력하세요..." />
        <button type="submit" disabled={isPending}>작성</button>
      </form>
    </div>
  );
}`,
        language: 'typescript',
        createdAt: '2026-07-22T15:10:00Z',
        votes: 18,
        isAccepted: true
      },
      {
        id: 'a-101-2',
        questionId: 'q-101',
        author: 'Gemini AI Advisor',
        isAI: true,
        authorBadge: 'AI Dev Mentor',
        content: `추가 팁으로 네트워크 오류 발생 시 rollback 처리도 중요합니다!
\`useOptimistic\`은 액션 함수 실행이 완료되거나 throw되면 자동으로 이전 상태(currentComments)로 복원됩니다. 
따라서 별도의 수동 되돌리기(Rollback) 로직을 작성할 필요 없이, 서버 액션에서 실패 시 에러만 throw하면 리액트가 원래 상태로 깨끗하게 되돌려줍니다.`,
        createdAt: '2026-07-22T15:20:00Z',
        votes: 9,
        isAccepted: false
      }
    ]
  },
  {
    id: 'q-102',
    title: 'PostgreSQL에서 1,000만 건 테이블의 타임스탬프 범위 조회 성능이 떨어질 때 B-Tree vs BRIN 인덱스 선택 기준',
    content: `현재 로그성 빅데이터 테이블(약 1,500만 행)을 운영 중입니다.
주요 쿼리는 최근 3일치 로그를 조회하는 \`WHERE created_at >= NOW() - INTERVAL '3 days'\` 구문입니다.

B-Tree 인덱스를 걸어 두었으나 인덱스 용량만 2GB에 달해 메모리 낭비가 심하고, 새로운 로그 입력 시 인덱스 업데이트 오버헤드가 큽니다.
BRIN (Block Range Index)으로 교체하면 용량 절감 및 조회 성능 개선 효과가 클지 경험자분들의 의견을 구합니다!`,
    codeSnippet: `-- 현재 인덱스
CREATE INDEX idx_logs_created_at ON user_logs (created_at DESC);

-- 고려 중인 BRIN 인덱스
CREATE INDEX idx_logs_created_at_brin ON user_logs USING brin (created_at);`,
    language: 'sql',
    author: 'DBA_Wizard',
    authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces',
    authorRole: 'Database Engineer',
    category: 'Database',
    tags: ['PostgreSQL', 'DatabaseIndex', 'PerformanceTuning', 'BRIN', 'SQL'],
    createdAt: '2026-07-22T11:00:00Z',
    votes: 31,
    views: 680,
    answerCount: 1,
    isSolved: true,
    isBookmarked: false,
    answers: [
      {
        id: 'a-102-1',
        questionId: 'q-102',
        author: 'DataArch',
        authorAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces',
        authorBadge: 'PostgreSQL Certified',
        content: `**BRIN (Block Range Index) 사용 시 완벽한 유즈케이스입니다!**

BRIN 인덱스는 데이터가 물리적으로 디스크에 시간순으로 순차 정렬되어 채워지는(Physical correlation ≈ 1.0) 시리얼/타임스탬프 컬럼에 최적화되어 있습니다.

**장점:**
1. **용량 99% 절감**: B-Tree가 2GB라면 BRIN은 몇 MB 수준으로 감소합니다.
2. **INSERT 오버헤드 거의 없음**: 페이지 블록 범위의 min/max만 기록하므로 행 단위 인덱스 갱신이 발생하지 않습니다.

**주의사항:**
- 만약 과거 날짜의 데이터가 뒤늦게 INSERT되거나 UPDATE/DELETE로 인해 순서가 뒤섞이면 BRIN 효율이 급격히 떨어집니다. 이 경우 \`pg_repack\`으로 재정렬하거나 B-Tree 파티셔닝(Partitioning)과의 조합을 추천합니다.`,
        createdAt: '2026-07-22T12:15:00Z',
        votes: 27,
        isAccepted: true
      }
    ]
  },
  {
    id: 'q-103',
    title: 'Go 언어에서 Goroutine Leak(고루틴 누수) 추적 및 Context 타임아웃 안에서 안전하게 락 처리하는 방법',
    content: `Go 백엔드 API 서비스에서 대량의 외부 HTTP API 요청을 수신할 때 메모리 사용량이 계속 증가하다가 OOM이 발생하는 이슈가 있습니다.
pprof 분석 결과 goroutine 개수가 떨어지지 않고 누수되고 있었습니다.

채널(Channel)이나 Context 타임아웃 발생 시 고루틴이 영원히 차단(Blocked)되는 현상을 방지하는 안전한 패턴 패턴 표준이 궁금합니다.`,
    codeSnippet: `func fetchExternalData(ctx context.Context, url string) (string, error) {
  ch := make(chan string) // unbuffered channel!
  
  go func() {
    res, _ := http.Get(url)
    ch <- res.Status // ctx.Done() 발생 시 여기서 대기하며 고루틴 누수 발생!
  }()

  select {
  case <-ctx.Done():
    return "", ctx.Err()
  case res := <-ch:
    return res, nil
  }
}`,
    language: 'go',
    author: 'GopherKorea',
    authorAvatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&h=100&fit=crop&crop=faces',
    authorRole: 'Backend Developer',
    category: 'Backend',
    tags: ['Go', 'Golang', 'Goroutine', 'Concurrency', 'MemoryLeak'],
    createdAt: '2026-07-21T18:20:00Z',
    votes: 19,
    views: 390,
    answerCount: 1,
    isSolved: false,
    isBookmarked: false,
    answers: [
      {
        id: 'a-103-1',
        questionId: 'q-103',
        author: 'GoGuru',
        authorAvatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=100&h=100&fit=crop&crop=faces',
        authorBadge: 'Go Core Enthusiast',
        content: `작성하신 코드에서 원인을 정확히 짚어내셨습니다!
Unbuffered channel (\`make(chan string)\`)을 쓸 때 수신 측(\`select\`)에서 \`ctx.Done()\`으로 빠져나가면, 고루틴은 채널 전송 \`ch <- res.Status\` 단계에서 아무도 받는 사람이 없어서 **영원히 차단(Blocked)**됩니다.

**해결책 2가지:**
1. **Buffered Channel 1개 사용**: \`ch := make(chan string, 1)\`로 만들면 수신자가 떠나도 비동기로 1개 채널 버퍼에 집어넣고 고루틴이 정상 종료됩니다.
2. **http.NewRequestWithContext 활용**: http 클라이언트 자체에 context를 전달하여 타임아웃 발생 시 네트워크 I/O 자체가 커넥션을 끊고 에러를 반환하도록 합니다.`,
        codeSnippet: `func fetchExternalData(ctx context.Context, url string) (string, error) {
  // 1. Buffered channel 사용으로 고루틴 송신 차단 방지
  ch := make(chan string, 1) 
  
  go func() {
    req, err := http.NewRequestWithContext(ctx, "GET", url, nil)
    if err != nil {
      return
    }
    resp, err := http.DefaultClient.Do(req)
    if err != nil {
      return
    }
    defer resp.Body.Close()
    ch <- resp.Status
  }()

  select {
  case <-ctx.Done():
    return "", ctx.Err()
  case res := <-ch:
    return res, nil
  }
}`,
        language: 'go',
        createdAt: '2026-07-21T19:00:00Z',
        votes: 15,
        isAccepted: false
      }
    ]
  },
  {
    id: 'q-104',
    title: 'Docker 멀티스테이지 빌드로 Node.js / React 빌드 결과물 크기를 1/10 수준으로 줄이는 Dockerfile 정석',
    content: `Docker 이미지 빌드 시 node_modules와 devDependencies가 모두 포함되어 이미지가 1.2GB에 육박하고 빌드 속도가 매우 느립니다.
Distroless나 Alpine base를 써서 최적화된 Production 전용 무중단 배포 Dockerfile 구성을 공유받고 싶습니다.`,
    codeSnippet: `# 현재 크기가 너무 큰 Dockerfile
FROM node:20
WORKDIR /app
COPY . .
RUN npm install
RUN npm run build
CMD ["npm", "run", "start"]`,
    language: 'dockerfile',
    author: 'CloudDeployer',
    authorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=faces',
    authorRole: 'DevOps Lead',
    category: 'DevOps & Cloud',
    tags: ['Docker', 'DevOps', 'CI/CD', 'NodeJS', 'Container'],
    createdAt: '2026-07-20T09:15:00Z',
    votes: 42,
    views: 920,
    answerCount: 1,
    isSolved: true,
    isBookmarked: false,
    answers: [
      {
        id: 'a-104-1',
        questionId: 'q-104',
        author: 'DockerCaptain',
        authorAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&h=100&fit=crop&crop=faces',
        authorBadge: 'Cloud Native Engineer',
        content: `Node.js 멀티스테이지 빌드는 다음 3단계 패턴이 베스트 프랙티스입니다:
1. **dependencies-stage**: package.json 의존성 캐시 활용
2. **builder-stage**: 빌드 도구로 static/bundle 생성
3. **runner-stage**: 경량화된 node:20-alpine 기반 최소 구성 (약 80MB)만 복사하여 실행`,
        codeSnippet: `# 1. Base stage
FROM node:20-alpine AS base

# 2. Dependencies stage
FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# 3. Builder stage
FROM base AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 4. Runner stage (최종 이미지)
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json

USER nextjs
EXPOSE 3000
CMD ["node", "dist/server.cjs"]`,
        language: 'dockerfile',
        createdAt: '2026-07-20T10:40:00Z',
        votes: 35,
        isAccepted: true
      }
    ]
  }
];

export const CATEGORIES = [
  { name: 'All', icon: 'Globe', desc: '모든 개발 분야 Q&A' },
  { name: 'Frontend', icon: 'Layout', desc: 'React, Vue, Web Performance, CSS, TS' },
  { name: 'Backend', icon: 'Server', desc: 'Node.js, Go, Java, Python, Microservices' },
  { name: 'Database', icon: 'Database', desc: 'PostgreSQL, Redis, MySQL, MongoDB' },
  { name: 'DevOps & Cloud', icon: 'Cloud', desc: 'Docker, K8s, CI/CD, GCP, AWS' },
  { name: 'System Design', icon: 'Cpu', desc: 'Distributed Systems, Scaling, Architecture' },
  { name: 'Algorithms & CS', icon: 'Code', desc: 'Data Structures, Big-O, Interview' },
  { name: 'Security', icon: 'Shield', desc: 'OAuth, JWT, OWASP, Encryption' },
] as const;
