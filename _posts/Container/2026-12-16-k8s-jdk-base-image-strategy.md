---
published: true
layout: single
title: "JDK 컨테이너 이미지는 어떻게 골라야 할까? — 취약점이 뜨는 이유부터 Temurin·Corretto·Zulu, Slim·Alpine·Distroless까지"
category: Container
tags:
  - Kubernetes
  - Docker
  - JDK
  - Temurin
  - Distroless
  - 보안취약점
comments: true
author_profile: false
---

지난 글([Kubernetes Deployment에서 Argo Rollouts로](https://viassh.github.io/container/argo-rollouts-intro/))에서는 배포를 안전하게 굴리는 방법을 다뤘다. 이번에는 배포보다 한 단계 앞, **이미지를 만들 때** 생기는 골칫거리 이야기다.

어느 날 이미지 스캐너(Trivy, Grype, Docker Scout 등) 리포트를 열면 이런 줄이 잔뜩 찍혀 있다.

```
openssl       1.1.1f-1ubuntu2.19   CRITICAL
libssl1.1     1.1.1f-1ubuntu2.19   CRITICAL
zlib1g        1:1.2.11.dfsg-2      HIGH
curl          7.68.0-1ubuntu2.20   HIGH
...
```

내가 짠 자바 코드는 한 줄도 안 바꿨는데, 취약점은 수십 개다. 처음 보면 "내 코드에 문제가 있나?" 싶지만, 대부분은 **이미지 안에 딸려 들어온 리눅스 패키지** 때문이다. 이 글은 그 원리를 이해하고, 베이스 이미지를 어떻게 고르고 바꿔야 하는지를 초급~중급 개발자와 데브옵스 입문자 눈높이에 맞춰 정리한 기록이다.

## 1. 왜 JDK 이미지에 취약점이 자꾸 뜰까?

### 이미지 한 장은 "앱 + OS + JRE"의 묶음이다

컨테이너 이미지는 내 애플리케이션 jar 하나만 담고 있지 않다. `FROM`에 적은 베이스 이미지 위에 내 파일을 얹은 **층(layer)의 합**이다.

| 층 | 들어 있는 것 | 취약점 스캔 대상 |
| --- | --- | --- |
| 내 애플리케이션 | jar, 설정 파일 | 라이브러리 의존성(Gradle/Maven) |
| JRE / JDK | java 실행 환경, JDK 도구 | JDK 자체 CVE (드물지만 존재) |
| OS 패키지 | glibc, openssl, zlib, curl, bash | **여기서 대부분이 나온다** |

즉 `FROM openjdk:17` 한 줄로 나는 **우분투(또는 데비안) OS 전체와 그 위의 패키지 수백 개**를 함께 데려오는 셈이다. 그 패키지 중 하나에 CVE가 있으면, 내 코드와 무관하게 내 이미지 이름으로 취약점이 보고된다.

### 왜 "해결 방법 없음(no fix)"이 뜰까?

더 답답한 건 `fixed version`이 비어 있는 항목이다. 원인은 대개 두 가지다.

1. **베이스 이미지가 오래됨** — 예전에 만든 이미지를 그대로 쓰고 있으면, 그 안의 OS 릴리스가 이미 지원 종료(EOL)됐을 수 있다. 지원이 끝난 배포판에는 패치가 더 이상 나오지 않으니, 취약점은 영원히 "고칠 수 없음"으로 남는다.
2. **해당 패키지를 아무도 안 씀** — 배포판 유지보수자가 "이 기능은 실사용이 없고 고치면 호환성이 깨진다"고 판단하면 그대로 남는다.

이 두 번째가 실무에서 중요한 포인트다. **안 쓰는 패키지를 이미지에서 빼면, 그 패키지의 CVE도 같이 사라진다.** 취약점 숫자를 줄이는 방법은 결국 두 축이다.

- **표면 줄이기** — 필요 없는 도구와 패키지를 이미지에서 제거한다. (Slim / Alpine / Distroless)
- **최신 패치 받기** — 유지보수되는 이미지를 쓰고, 주기적으로 다시 빌드한다. (태그 전략)

이 글의 순서도 이 두 축을 따라간다. 먼저 어떤 JDK 이미지를 골라야 하는지(2장), 태그를 어떻게 적어야 하는지(3장), 그다음 OS 베이스를 어떻게 줄이는지(4장)를 보고, 마지막으로 안전하게 바꾸는 순서(5장)로 마무리한다.

## 2. 어떤 JDK 이미지를 골라야 할까?

### `openjdk` 공식 이미지는 이제 쓰면 안 된다

Docker Hub의 `openjdk` 공식 이미지는 **공식적으로 deprecated**다. Docker Hub 페이지에도 대체 이미지를 쓰라는 안내가 맨 위에 붙어 있다.

정확히 무슨 일이 있었냐면 이렇다.

- 2022년 7월 이후, `openjdk` 이미지는 **정식(GA) 빌드 업데이트를 멈췄다.** 남은 것은 Early Access(EA) 빌드뿐이다.
- 그런데도 `openjdk:17`, `openjdk:21-jdk-slim` 같은 태그는 이름만 남아 있었다. 사람들은 이걸 "계속 관리되는 17"로 오해했다. 실제로는 **2022년에 멈춘 빌드**였다.
- 결국 2025년 11월, 유지보수자들이 오해를 끊기 위해 이런 태그들을 정리했다. 지금 `FROM openjdk:17`로 빌드하면 `not found`로 실패한다.

```text
$ docker pull openjdk:17
Error response from daemon: failed to resolve reference "docker.io/library/openjdk:17":
docker.io/library/openjdk:17: not found
```

`openjdk:17.0.2`처럼 아주 구체적인 옛 태그는 아직 받아진다. 하지만 그건 **2022년 1월 빌드 그대로**다. 보안 패치가 3년 넘게 없는 JDK를 운영에 쓰는 건, 취약점 리포트를 끄겠다고 스캐너를 끄는 것과 비슷하다(그리고 실제로는 더 위험하다). 급한 불을 끄는 용도로만 쓰고, 그 주에 교체하는 게 맞다.

### 그래서 요즘 쓰는 세 가지: Temurin · Corretto · Zulu

Docker Hub가 공식 대체로 안내하는 이미지들이다. 셋 다 OpenJDK 소스를 빌드한 것이고 라이선스도 같다(GPLv2 + Classpath Exception). 차이는 **누가 만들고, 얼마나 오래 패치를 주고, 어떤 OS 베이스로 배포하는가**다.

**Eclipse Temurin (eclipse-temurin)**

- Eclipse Adoptium 재단이 만드는 **벤더 중립** 배포판. 특정 클라우드나 회사에 묶이지 않는다는 게 가장 큰 장점이다.
- 모든 릴리스가 Java 호환성 검증(JCK)과 AQAvit 품질 테스트를 통과해야 한다. 여러 벤더가 함께 관리해서 품질 편차가 적다.
- SDKMAN!의 기본 JDK이기도 하다. 즉 "특별한 이유가 없으면 이걸 쓰라"는 선택지.
- 이미지 태그는 `버전-종류-OS` 규칙이다. `21-jre-jammy`(우분투 22.04), `21-jre-noble`(24.04), `21-jre-alpine`처럼 OS를 코드네임으로 구분한다. **참고로 Temurin에는 `-slim` 태그가 없다.** 예전 `openjdk:17-slim`을 그대로 옮기다 보면 없는 태그를 찾게 되니 주의하자.
- 무료 업데이트 기간은 21이 최소 2029년 말까지, 25가 최소 2031년까지로 예고되어 있다. 다만 Adoptium 자체는 상용 SLA를 팔지 않는다. 계약이 필요하면 IBM·Red Hat·Azul 같은 재단 멤버에게 따로 사야 한다.

**Amazon Corretto (amazoncorretto)**

- AWS가 만들고 **아마존 내부 수천 개 서비스에서 실제로 돌리는** 배포판이다. 실전 검증이 강점.
- AWS가 먼저 발견한 버그를 OpenJDK 업스트림에 올라가기 전에 먼저 백포트하기도 한다.
- 무료 업데이트 기간이 길고 날짜가 명시돼 있다(21은 2030년 10월, 25는 2032년 10월까지). 장기간 무료 패치가 필요한 곳에 유리하다.
- 이미지는 Amazon Linux 2 / Amazon Linux 2023 / Alpine 기반이다. `-headless`(GUI 라이브러리 제외)와 `-headful` 변형이 있어 크기를 줄일 수 있다.
- **가장 많이 밟는 함정: `amazoncorretto:latest`는 Java 8이다.** "최신"을 기대하고 `latest`를 쓰면 2014년에 나온 Java 8을 배포하게 된다. 반드시 `21`, `21.0.13-al2023-headless`처럼 버전을 적자.
- 상용 지원은 AWS Support 플랜에 묶여 있다. AWS 밖(온프레미스, 멀티클라우드)에서는 지원 경계 밖이라는 점이 제약이다.

**Azul Zulu (azul/zulu-openjdk)**

- Azul이 만드는 배포판. **지원 플랫폼이 가장 넓다** — Windows on ARM, Solaris, 32비트, musl(Alpine)까지 커버한다.
- CRaC(체크포인트에서 즉시 기동) 빌드를 무료로 제공하는 몇 안 되는 곳이다. 기동 시간이 중요한 서비스라면 고려할 만하다.
- 유료 지원(Azul Platform Core)이 JDK 단위 계약으로 제공되고, Java 6/7 레거시까지 커버한다. 금융권처럼 벤더 SLA가 필요한 환경에서 자주 보인다.
- 무료 빌드는 **지원 의무가 없다**(no obligation). "무료니까 괜찮다"와 "누군가 책임진다"는 다른 이야기라는 점만 기억하자.

| 항목 | Eclipse Temurin | Amazon Corretto | Azul Zulu |
| --- | --- | --- | --- |
| 만드는 곳 | Eclipse Adoptium | AWS | Azul |
| 라이선스 | GPLv2 + CPE | GPLv2 + CPE | GPLv2 + CPE |
| 무료 업데이트 | 21: 2029년 말~, 25: 2031년~ | 21: 2030-10, 25: 2032-10 | 종료일 미공지 |
| 상용 지원 | 서드파티(IBM/Red Hat/Azul 등) | AWS Support 플랜 | Azul Platform Core (SLA) |
| 이미지 베이스 | Ubuntu, Alpine, UBI | Amazon Linux 2/2023, Alpine | Ubuntu, Debian, Alpine, Distroless |
| 특징 | 벤더 중립, SDKMAN 기본 | AWS 실전 검증, 긴 무료 기간 | 플랫폼 최다, CRaC, 레거시 |
| 이런 팀에 | 대부분의 팀 (기본 선택) | AWS 중심 운영, 장기 무료 패치 | 특수 플랫폼, SLA 계약 필요 |

정리하면 이렇게 고르면 된다.

- **고민되면 Temurin.** 벤더 중립이고 자료가 가장 많다.
- **AWS 위에서 돌리고 오래 무료로 패치받고 싶으면 Corretto.**
- **특수 플랫폼·CRaC·계약 지원이 필요하면 Zulu.**

어느 것을 고르든, **같은 JDK라도 OS 베이스가 다르면 이미지 크기와 취약점 목록이 완전히 달라진다.** JDK 벤더를 고르는 일과 OS 베이스를 고르는 일은 별개라는 것도 함께 기억해 두자.

## 3. `latest` 대신 버전을 꼭 적어야 하는 이유

### 태그는 "고정된 이름"이 아니다

`FROM eclipse-temurin:21`이라고 적으면, 그 이미지는 **빌드할 때마다 달라질 수 있다.** `21`은 특정 이미지가 아니라 "지금의 21"을 가리키는 움직이는 이름이기 때문이다.

무엇이 문제냐면,

- **재현이 안 된다.** 지난주에 통과한 빌드가 이번 주에 다른 이미지로 만들어진다. "코드는 안 바꿨는데 왜 다르게 동작하지?"의 흔한 원인이다.
- **취약점 추적이 안 된다.** 스캐너가 어제 3개, 오늘 40개를 보고해도, 그게 내 코드 때문인지 베이스 이미지가 바뀐 건지 구분할 수 없다.
- **조용한 OS 변경이 일어난다.** 실제로 지금 `eclipse-temurin:21`이 가리키는 OS는 Ubuntu 25.10(resolute)이다. `21-jre-jammy`는 22.04, `21-jre-noble`은 24.04다. 코드 한 줄 안 바꿨는데 베이스 OS가 바뀌면 시간대·로케일·OpenSSL 버전·라이브러리 경로가 전부 달라질 수 있다.

이건 `latest`만의 문제가 아니다. **`21`, `21-jre`, 심지어 `21-jre-jammy`도 계속 갱신되는 태그다.** 갱신되는 것 자체는 보안 패치를 받는 좋은 일이지만, "내가 지금 무엇을 배포하는지"를 모르는 상태가 되면 안 된다.

### 권장: 패치 버전 + OS까지 적고, 갱신은 자동화한다

가장 실용적인 절충은 이렇다.

```dockerfile
# 1) 명확히 고정: JDK 메이저 + 패치 + 빌드 번호 + OS 코드네임
FROM eclipse-temurin:21.0.13.1_2-jre-jammy

# 2) 더 강하게 고정하고 싶다면 digest까지
# FROM eclipse-temurin:21.0.13.1_2-jre-jammy@sha256:...
```

- `21.0.13.1_2`처럼 **패치·빌드 번호**를 적으면 "무엇을 배포하는지"가 명확해진다.
- `-jammy`처럼 **OS 코드네임**을 붙이면 OS가 조용히 바뀌는 일을 막을 수 있다. 우분투는 `jammy`(22.04) → `noble`(24.04) → `resolute`(25.10) 순으로 올라간다. 데비안은 `bookworm`(12) → `trixie`(13)처럼 이름이 바뀐다.
- digest까지 고정하면 **완전히 재현 가능**해진다. 대신 보안 패치도 못 받으니, 반드시 갱신 자동화와 함께 써야 한다.

고정의 대가가 "영원히 낡은 이미지"가 되지 않도록, 보통 다음을 같이 둔다.

- **Renovate 또는 Dependabot** — 베이스 이미지 새 버전이 나오면 PR을 자동으로 올린다. 사람은 테스트 통과만 확인하고 머지한다.
- **정기 재빌드** — 주 1회 정도 CI가 주기적으로 이미지를 다시 빌드·스캔하게 한다. 코드 변경이 없어도 최신 패치를 먹는다.
- **스캔 게이트** — `CRITICAL`이 있으면 배포를 막는 규칙. 기준선을 정해 두면 "언제부터 늘었는지"가 보인다.

### JDK가 아니라 JRE로 충분한가?

런타임 컨테이너에는 **컴파일러와 개발 도구가 필요 없다.** JDK 이미지에는 `javac`, `jcmd`, `jstack`, `jmap` 같은 도구가 함께 들어가고, 그만큼 크기도 크고 취약점 표면도 넓다(예: `21-jdk-jammy` 약 209MB vs `21-jre-jammy` 약 99MB).

그래서 실무에서는 **멀티스테이지 빌드**로 역할을 나눈다.

```dockerfile
# ---- build stage: JDK가 필요하다
FROM eclipse-temurin:21.0.13.1_2-jdk-jammy AS build
WORKDIR /workspace
COPY . .
RUN ./gradlew clean bootJar --no-daemon

# ---- runtime stage: JRE만 있으면 된다
FROM eclipse-temurin:21.0.13.1_2-jre-jammy
WORKDIR /app
COPY --from=build /workspace/build/libs/app.jar /app/app.jar

# exec form으로 써야 SIGTERM이 JVM까지 전달된다
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
```

주의할 점 몇 가지.

- **JRE 태그가 없는 이미지도 있다.** Corretto는 `-headless`가 GUI 라이브러리를 뺀 JRE에 가까운 변형이다. 벤더마다 이름이 다르니 태그를 확인하고 고르자.
- Java 11 이후로는 JDK 배포판이 jlink로 JRE를 만들어 제공하는 방식이라, 벤더·버전별로 JRE 이미지 구성이 조금씩 다르다. "JRE니까 무조건 가볍다"고 단정하기보다 실제 크기를 확인하는 게 좋다.
- `ENTRYPOINT`는 반드시 배열(exec form)로 쓴다. `ENTRYPOINT java -jar app.jar`처럼 셸 문자열로 쓰면 PID 1이 셸이 되어 신호 전달이 보장되지 않는다. 셸이 SIGTERM을 받아도 자식 프로세스인 JVM까지 전달되지 않으면, 쿠버네티스는 기다리다 결국 SIGKILL로 끝내버린다. 우아한 종료(graceful shutdown)가 필요한 서비스에서 실제로 장애를 만드는 지점이다.

## 4. Slim · Alpine · Distroless 3가지 비교

이제 OS 베이스 이야기다. 같은 Temurin이라도 `jammy`, `alpine`, 그리고 아예 다른 프로젝트인 `distroless` 중에서 고를 수 있다.

![JDK 베이스 이미지 4종 비교: Full JDK, Slim, Alpine, Distroless](../../assets/images/post/k8s-jdk-base-image-strategy/jdk-base-image-comparison.png)

*왼쪽으로 갈수록 편하지만 뚱뚱하고, 오른쪽으로 갈수록 가볍고 안전하지만 다루기가 까다롭다.*

### 크기부터 보면 (2026년 12월, Docker Hub 압축 다운로드 기준)

| 이미지 | 대략 크기 | 비고 |
| --- | --- | --- |
| `eclipse-temurin:21` (JDK) | 약 225MB | 기본 태그, Ubuntu 25.10 기반 |
| `eclipse-temurin:21-jdk-jammy` | 약 209MB | 빌드 스테이지용 |
| `eclipse-temurin:21-jre-jammy` | 약 99MB | 런타임 기본 선택지 |
| `eclipse-temurin:17-jre-jammy` | 약 94MB | 17을 쓴다면 |
| `eclipse-temurin:21-jre-alpine` | 약 77MB | musl libc |
| `gcr.io/distroless/java21-debian13` | 약 64MB | JRE + 최소 런타임만 |

재미있는 지점: **Distroless가 Alpine보다 작다.** Alpine은 `apk` 패키지 매니저와 BusyBox가 들어 있어서, "가장 작다"는 통념이 항상 참은 아니다.

### Slim — 호환성 좋은 기본값

- 데비안/우분투 계열을 최소화한 이미지다. **glibc를 그대로 쓰기 때문에** 자바 생태계의 네이티브 라이브러리가 거의 다 문제없이 돈다.
- Temurin에는 `-slim`이라는 이름의 태그가 없지만, 실제로는 `-jammy`·`-noble` 같은 우분투 코드네임 태그가 이 자리를 맡는다. (`openjdk` 시절의 `-slim`과 같은 역할이다.)
- `bash`와 `apt`가 남아 있어, 이미지 빌드 중 패키지를 추가하거나(`RUN apt-get install -y ...`) 장애 때 들어가서 확인하기 쉽다.
- 단점: 남아 있는 패키지가 많아 취약점 수도 Alpine·Distroless보다 많다. 그리고 "최소화"라 해도 OS 패키지 수백 개는 그대로다.
- **추천: 처음 바꾸는 팀, 운영 중 장애 대응이 잦은 서비스.** 무난하고 실패가 적다.

### Alpine — 초경량, 그러나 호환성 주의

- `musl libc` + BusyBox 조합으로 매우 작다. 네트워크·이미지 전송 비용이 민감한 환경에서 인기다.
- **가장 많이 겪는 문제는 glibc 전용 네이티브 라이브러리다.** 예를 들어 Netty의 `netty-tcnative`, snappy, 일부 JNI 라이브러리는 배포 파일 이름이 `linux-x86_64`(glibc) 기준으로 고정돼 있다. musl 환경에서는 이런 라이브러리가 로드되지 않고 조용히 다른 구현으로 떨어지거나, 아예 `UnsatisfiedLinkError`로 죽는다. 라이브러리 쪽에서 musl 빌드를 제공하지 않으면, Alpine을 쓰는 순간 그 기능을 포기해야 한다.
- musl의 메모리 할당자 특성상 glibc보다 처리량이 떨어지는 사례도 보고된다. 벤치마크 없이 "작으니까 빠르다"고 가정하면 안 된다.
- **시간대(tzdata)가 기본으로 없을 수 있다.** `TZ=Asia/Seoul`을 줘도 JVM이 UTC로 뜨는 흔한 사고가 여기서 난다. 필요하면 `RUN apk add --no-cache tzdata`로 넣어야 한다.
- **추천: 이미지 크기가 정말 중요하고, 네이티브 의존성이 없는 단순한 Spring Boot 서비스.** 도입 전에 반드시 실제 부하·기능 테스트를 돌려야 한다.

### Distroless — 가장 안전, 가장 불편

- Google이 관리하는 이미지로, 이름 그대로 "배포판을 없앤" 이미지다. 들어 있는 것은 **JRE + glibc + ca-certificates + tzdata + `/tmp` + 최소 `/etc/passwd`** 정도다.
- **셸도, 패키지 매니저도, `curl`도 없다.** 공격자가 컨테이너에 들어와도 쓸 도구가 없고, 안 쓰는 패키지가 없으니 CVE 숫자도 가장 적다.
- `ca-certificates`와 `tzdata`는 들어 있으므로 HTTPS 통신과 `TZ=Asia/Seoul`은 정상 동작한다. (그래도 실제로 한 번 확인하는 습관이 좋다.)
- 엔트리포인트가 `java -jar`로 설정돼 있어서, `CMD ["/app/app.jar"]`처럼 **jar 경로만 넘기면 된다.**
- 기본 태그는 root(UID 0)로 실행된다. root를 피하려면 **`:nonroot` 태그를 명시**해야 하고, 그러면 UID 65532로 실행된다. 쿠버네티스 `securityContext.runAsNonRoot: true`를 쓰는 클러스터라면 이 태그를 빼먹으면 파드가 시작조차 하지 않으니 주의하자.
- 단점은 명확하다. **들어가서 볼 수가 없다.** `kubectl exec -it ... -- /bin/sh`는 실패한다. 로그와 메트릭, 그리고 ephemeral container(`kubectl debug`)가 유일한 도구다.
- **추천: 보안 요구가 강하고, 로그·메트릭이 잘 갖춰져 있으며, 디버깅 절차를 미리 준비한 팀.**

| 항목 | Slim (jammy/noble) | Alpine | Distroless |
| --- | --- | --- | --- |
| libc | glibc | musl | glibc |
| 크기(JRE 21 기준) | 약 99MB | 약 77MB | 약 64MB |
| 네이티브 라이브러리 호환성 | 좋음 | 주의 필요 | 좋음(단, 최소 구성) |
| 셸 / 패키지 매니저 | 있음 (bash/apt) | 있음 (sh/apk) | **없음** |
| tzdata | 포함 | 별도 설치 필요할 수 있음 | 포함 |
| 취약점 표면 | 보통 | 작음 | 가장 작음 |
| 디버깅 난이도 | 쉬움 | 쉬움 | 어려움(kubectl debug) |
| 이런 팀에 | 기본값 | 크기 극한, 단순 앱 | 보안 우선, 운영 성숙 |

## 5. 안전하게 바꾸는 순서와 주의할 점 3가지

베이스 이미지 교체는 "Dockerfile 한 줄 바꾸기"처럼 보이지만, 실제로는 **모든 서비스의 런타임 환경을 바꾸는 일**이다. 한 번에 갈아엎으면 어디서 문제가 생겼는지 알 수 없다. 순서를 정해서 움직이자.

### 바꾸는 순서

1. **현황 파악** — 지금 어떤 베이스 이미지를 쓰는지 목록을 뽑는다.

   ```bash
   kubectl get pods -A -o jsonpath='{range .items[*]}{.spec.containers[*].image}{"\n"}{end}' | sort -u
   ```

   이미지 이름만 보면 `openjdk:17`처럼 위험한 태그가 어디에 남아 있는지 바로 드러난다.

2. **기준선 기록** — 바꾸기 전에 스캔 결과를 저장해 둔다. "취약점 몇 건"이라는 숫자가 있어야 개선을 증명할 수 있다.

   ```bash
   trivy image --severity HIGH,CRITICAL eclipse-temurin:17-jre-jammy > before.txt
   ```

3. **작은 서비스 하나에 먼저** — 트래픽이 적고 롤백이 쉬운 서비스를 고른다. JDK 벤더는 그대로 두고 OS 베이스만 바꾸는 것부터 시작하면 변수를 줄일 수 있다(예: `openjdk:17` → `eclipse-temurin:17.0.21.1_2-jre-jammy`).
4. **같은 조건에서 비교** — 기능 스모크 테스트, 기동 시간, 메모리 사용량, 로그에 찍히는 시간대, 외부 연동(DB·Kafka·인증서)까지 확인한다. 지난 글의 Argo Rollouts 카나리를 붙이면 사용자 트래픽의 5~10%만 새 이미지로 보내고 확인할 수 있다.
5. **점진적 확대** — 문제가 없으면 서비스 그룹 단위로 넓힌다. Distroless는 **가장 마지막**에, 디버깅 절차를 준비한 뒤에 적용한다.

### 주의 1: 한국 시간대(`TZ=Asia/Seoul`)

가장 흔하고, 가장 늦게 발견되는 문제다. 컨테이너는 기본이 UTC다. JVM이 UTC로 뜨면 배치가 9시간 어긋나거나, 로그 시간이 맞지 않아 장애 분석이 엉킨다.

```yaml
env:
  - name: TZ
    value: Asia/Seoul
```

- `TZ` 환경변수는 **이미지에 tzdata(시간대 데이터)가 있어야** 동작한다. Slim과 Distroless는 포함되어 있고, Alpine 계열은 별도 설치가 필요할 수 있다.
- 환경변수가 잘 먹지 않으면 JVM 옵션으로 직접 지정하는 방법이 확실하다.

  ```dockerfile
  ENTRYPOINT ["java", "-Duser.timezone=Asia/Seoul", "-jar", "/app/app.jar"]
  ```

- 확인은 이렇게 한다.

  ```bash
  java -XshowSettings:properties -version 2>&1 | grep -i timezone
  # user.timezone = Asia/Seoul
  ```

- 참고로 JDK 10부터 컨테이너의 CPU·메모리 제한을 JVM이 자동 인식한다(`-XX:+UseContainerSupport` 기본값). 예전 자료에 있는 `-XX:+UnlockExperimentalVMOptions` 조합은 이제 필요 없다.

### 주의 2: 인증서 등록

사내 CA, 프록시, 사설 레지스트리를 쓰는 환경에서는 베이스 이미지를 바꾸는 순간 TLS가 깨진다. 이미지마다 신뢰 저장소 경로와 도구가 다르기 때문이다.

- 시스템 저장소(OS 레벨): `/usr/local/share/ca-certificates/`에 `.crt`를 넣고 `update-ca-certificates` 실행. Debian/Ubuntu 계열은 `ca-certificates` 패키지가 필요하다.
- JVM 저장소: Temurin 기준 `$JAVA_HOME/lib/security/cacerts`다(컨테이너에서는 보통 `/opt/java/openjdk/lib/security/cacerts`).

  ```dockerfile
  COPY certs/internal-ca.crt /tmp/internal-ca.crt
  RUN keytool -importcert -noprompt -trustcacerts \
        -alias internal-ca \
        -file /tmp/internal-ca.crt \
        -keystore "$JAVA_HOME/lib/security/cacerts" \
        -storepass changeit
  ```

- `keytool`은 JDK에 들어 있다. **런타임 스테이지가 JRE라면 `keytool`이 없을 수 있으니**, 인증서 등록은 빌드 스테이지에서 하거나 JDK 이미지를 쓰는 별도 단계로 분리해야 한다. (`-Djavax.net.ssl.trustStore`로 외부 파일을 지정하는 방법도 있다.)
- Distroless는 `update-ca-certificates`도 `keytool`도 없다. 인증서를 넣어야 한다면 **미리 신뢰 저장소를 만든 이미지를 준비**하거나, 멀티스테이지로 `cacerts` 파일만 복사해서 넣는 방식을 쓴다.

### 주의 3: 셸이 없을 때 확인하는 법

Distroless처럼 셸이 없는 이미지에서는 `kubectl exec -it <pod> -- sh`가 안 된다. 그래도 확인할 방법은 있다.

- **로그부터** — `kubectl logs <pod> --previous`로 죽기 직전 로그를 본다. 기동 실패는 대부분 여기서 원인이 나온다.
- **이벤트** — `kubectl describe pod <pod>`의 `Events`에서 이미지 풀 실패, OOMKilled, 프로브 실패를 확인한다.
- **ephemeral container로 옆에서 들여다보기** — 파드를 재시작하지 않고 디버깅 컨테이너를 붙인다.

  ```bash
  kubectl debug -it <pod> --image=busybox:1.36 --target=app -- sh
  ```

  `--target`을 주면 같은 프로세스 네임스페이스를 공유해서 `netstat`, `nc` 등으로 네트워크를 확인할 수 있다. 임시 컨테이너는 `kubectl delete pod`로 정리된다. (ephemeral container는 쿠버네티스 1.25부터 정식 기능이다. 그보다 오래된 클러스터라면 `--copy-to` 방식만 쓸 수 있다.)

- **복제해서 확인하기** — 원본을 건드리지 않고 같은 스펙의 파드를 하나 더 띄운다.

  ```bash
  kubectl debug <pod> --copy-to=app-debug --container=app --image=busybox:1.36
  kubectl exec -it app-debug -c app -- sh
  ```

- **Distroless의 `:debug` 태그** — `java21-debian13:debug`처럼 `debug-` 접두사가 붙은 변형에는 BusyBox와 `ldd` 같은 도구가 들어 있다. 운영은 일반 태그, 문제 분석은 debug 태그로 임시 파드를 띄우는 식으로 쓴다.
- **읽기 전용 파일시스템을 쓴다면** — `readOnlyRootFilesystem: true`에서 앱이 `/tmp`에 쓰려다 죽는 경우가 많다. Distroless에는 `/tmp`가 있지만 읽기 전용으로 잠그면 쓸 수 없으니, `emptyDir`을 `/tmp`에 마운트해 준다.

  ```yaml
  volumeMounts:
    - name: tmp
      mountPath: /tmp
  volumes:
    - name: tmp
      emptyDir: {}
  ```

### 정리

- 이미지 취약점의 대부분은 내 코드가 아니라 **베이스 이미지의 OS 패키지**에서 나온다. 안 쓰는 패키지를 빼면 CVE도 같이 사라진다.
- `openjdk` 공식 이미지는 deprecated다. **Temurin(기본), Corretto(AWS·장기 무료), Zulu(특수 플랫폼·SLA)** 중에서 고른다.
- `latest`나 `21` 같은 움직이는 태그는 재현성과 추적 가능성을 모두 잃는다. **패치 버전 + OS 코드네임**까지 적고, 갱신은 Renovate/Dependabot과 정기 재빌드로 자동화한다.
- 런타임은 JRE, 빌드는 JDK. 멀티스테이지로 나누고 `ENTRYPOINT`는 exec form으로 쓴다.
- 호환성이 중요하면 **Slim**, 크기가 극한이면 **Alpine**(musl 주의), 보안이 최우선이면 **Distroless**(디버깅 절차 필수).
- 바꿀 때는 **작은 서비스 → 지표 확인 → 카나리 → 확대** 순서로. 그리고 `TZ`, 인증서, 셸 없을 때의 확인법을 미리 준비한다.

다음 글에서는 이 과정을 자동화하는 쪽, 즉 CI에서 Trivy로 스캔하고 `CRITICAL`이 있으면 배포를 막는 게이트와, 베이스 이미지 갱신 PR을 자동으로 만드는 구성을 다뤄 보려 한다.

### 참고

- Docker Hub `openjdk` (deprecated 안내): <https://hub.docker.com/_/openjdk>
- docker-library/openjdk 저장소: <https://github.com/docker-library/openjdk>
- Eclipse Temurin: <https://adoptium.net/>
- Amazon Corretto: <https://aws.amazon.com/corretto/>
- Azul Zulu: <https://www.azul.com/downloads/>
- Google Distroless: <https://github.com/GoogleContainerTools/distroless>
- Trivy: <https://trivy.dev/>
- Kubernetes ephemeral container으로 디버깅: <https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/#ephemeral-container>
