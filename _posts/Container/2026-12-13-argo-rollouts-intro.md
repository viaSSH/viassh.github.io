---
published: true
layout: single
title: "Kubernetes Deployment에서 Argo Rollouts로: 개념과 기본 동작 원리"
category: Container
tags:
  - Kubernetes
  - Argo Rollouts
  - Canary
  - Blue-Green
comments: true
author_profile: false
---

지난 글([Github Action + ECR + Argocd 연동기](https://viassh.github.io/network/github-action-ecr-cicd/))에서는 Push 한 번으로 EKS까지 배포되는 파이프라인을 만들었다. 그 파이프라인이 해결해 준 것은 "이미지가 바뀌면 새 버전이 뜬다"까지였다. 그런데 실제 운영에서는 그 다음 질문이 남는다.

> 새 버전이 정말 괜찮은지, 누가 어떻게 확인하고, 문제가 있으면 얼마나 빨리 되돌릴 것인가?

`Deployment`의 `RollingUpdate`는 이 질문에 답하기에 부족하다. Argo Rollouts는 바로 그 지점, 즉 **배포 이후의 검증과 되돌림**을 쿠버네티스 리소스로 선언할 수 있게 해 주는 도구다.

![RollingUpdate vs Argo Rollouts](../../assets/images/post/argo-rollouts-intro/rollingupdate-vs-canary.png)

## 1. Deployment RollingUpdate로는 부족한 순간

`Deployment`의 `strategy.rollingUpdate`는 `maxSurge`와 `maxUnavailable`로 파드를 조금씩 교체한다. 단순하고 안정적이지만, 다음 세 가지가 늘 아쉽다.

**1) 트래픽 비율을 정밀하게 제어할 수 없다**

`maxSurge: 25%`는 "파드 개수의 25%"이지 "사용자의 25%"가 아니다. 예를 들어 `replicas: 4`에서 새 버전 파드 1개를 띄우면 트래픽은 대략 25%가 간다. 그런데 `replicas: 10`에서 5%만 보내고 싶다면? 파드를 0.5개 띄울 수는 없으니 불가능하다. 파드 수를 늘려 근사하는 것 말고는 방법이 없다.

**2) 메트릭 기반 자동 롤백이 없다**

RollingUpdate가 "성공"이라고 판단하는 기준은 `readinessProbe` 통과와 `progressDeadlineSeconds` 안에 진행되는지 여부뿐이다. 파드는 정상인데 에러율이 5%에서 20%로 뛰는 상황은 RollingUpdate 입장에서 완벽한 성공이다. `kubectl rollout undo`는 결국 사람이 대시보드를 보고 판단해서 실행하는 수동 작업이다.

**3) 단계적 검증과 일시정지를 선언할 수 없다**

`kubectl rollout pause`는 있지만, "20%에서 10분 대기 → 40%에서 10분 대기"처럼 단계를 정의하고, 각 단계마다 분석을 붙이고, 결과에 따라 자동으로 진행 또는 중단시키는 일은 불가능하다.

| 항목 | Deployment RollingUpdate | Argo Rollouts |
| --- | --- | --- |
| 트래픽 비율 제어 | 파드 수 비율로 근사 | `setWeight` + 트래픽 라우터 연동 시 정밀 제어 |
| 단계 정의 | 없음 (파드 교체만) | `steps` 목록으로 선언 |
| 자동 검증 | 없음 | `AnalysisTemplate` 기반 AnalysisRun |
| 자동 롤백 | 없음 (수동 undo) | 분석 실패 시 자동 abort |
| 일시정지 | 전체 pause만 | 단계별 pause (무기한 / 시간 지정) |

## 2. Argo Rollouts란?

Argo Rollouts는 Argo 프로젝트의 **Progressive Delivery 컨트롤러**다. 핵심은 `Deployment`를 대체하는 새 리소스, **`Rollout` CRD**다.

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: rollouts-demo
spec:
  replicas: 4
  revisionHistoryLimit: 3
  selector:
    matchLabels:
      app: rollouts-demo
  template:
    metadata:
      labels:
        app: rollouts-demo
    spec:
      containers:
        - name: rollouts-demo
          image: argoproj/rollouts-demo:blue
          ports:
            - containerPort: 8080
  strategy:
    canary:
      steps:
        - setWeight: 25
        - pause: { duration: 30s }
```

보면 알 수 있듯 `selector`, `template`, `replicas`, `revisionHistoryLimit`, `minReadySeconds`, `progressDeadlineSeconds` 등은 `Deployment`와 사실상 같다. 다른 것은 `strategy`뿐이다. `Deployment`의 `strategy.type`이 `RollingUpdate`/`Recreate` 두 가지라면, `Rollout`은 **`canary`와 `blueGreen`** 두 가지 전략을 갖는다. (`Recreate`는 지원하지 않으므로, 그런 워크로드는 `Deployment`로 남겨 두는 편이 낫다.)

### Deployment와의 관계: 대체이지, 감싸는 것이 아니다

가장 많이 오해하는 부분이라 짚고 넘어간다.

- `Rollout`은 `Deployment`를 만들지 않는다. **자신이 직접 ReplicaSet을 생성하고 관리**한다.
- 즉 클러스터에는 `Deployment` 컨트롤러와 별개로 `argo-rollouts` 컨트롤러가 떠 있고, 이 컨트롤러가 `Rollout`을 reconcile한다.
- 그래서 `kubectl get deploy`에는 보이지 않는다. `kubectl get rollout`(또는 `kubectl argo rollouts get rollout`)으로 봐야 한다.
- `kubectl rollout status/undo/restart`도 동작하지 않는다. 대신 `kubectl argo rollouts status/undo/restart`를 쓴다.
- HPA의 `scaleTargetRef`로는 `Rollout`을 지정할 수 있다. scale 서브리소스를 지원하기 때문이다.

### ReplicaSet을 다루는 방식

동작 원리는 `Deployment`와 같다. `spec.template`이 바뀌면 새 해시의 ReplicaSet을 만들고, 이전 ReplicaSet은 `revisionHistoryLimit`만큼 남겨 둔다.

차이는 **그 ReplicaSet에 트래픽을 얼마나 붙일지를 컨트롤러가 조정한다**는 점이다. Argo Rollouts는 파드 템플릿 해시(`rollouts-pod-template-hash`)를 Service의 selector에 주입해서, 어떤 ReplicaSet이 실제 트래픽을 받을지 바꾼다. Canary에서 `setWeight`를 올리는 것도, Blue-Green에서 승격(promote)하는 것도 결국 이 selector를 바꾸는 일이다.

### 설치

```bash
kubectl create namespace argo-rollouts
kubectl apply -n argo-rollouts -f https://github.com/argoproj/argo-rollouts/releases/latest/download/install.yaml
```

CLI 플러그인은 krew로 설치한다.

```bash
kubectl krew install argo-rollouts
kubectl argo rollouts version
```

이 글을 쓰는 시점의 최신 릴리스는 `v1.11.0`(2026-12-09)이다. 오래된 클러스터라면 `Rollout` CRD 버전과 컨트롤러 버전을 함께 맞춰 주는 것이 좋다.

## 3. 핵심 배포 전략 두 가지

### 3-1. Canary: 비율을 올려 가며 확인하기

`steps`는 위에서부터 순서대로 실행된다. 가장 기본이 되는 두 가지가 `setWeight`(카나리로 보낼 트래픽 비율)와 `pause`(대기)다.

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: rollouts-demo
spec:
  replicas: 10
  revisionHistoryLimit: 3
  selector:
    matchLabels:
      app: rollouts-demo
  template:
    metadata:
      labels:
        app: rollouts-demo
    spec:
      containers:
        - name: rollouts-demo
          image: argoproj/rollouts-demo:blue
          ports:
            - containerPort: 8080
  strategy:
    canary:
      maxSurge: "25%"
      maxUnavailable: 0
      stableService: rollouts-demo-stable   # 트래픽 라우팅 사용 시 기준이 되는 Service
      canaryService: rollouts-demo-canary   # 새 버전 파드만 가리키는 Service
      steps:
        - setWeight: 20
        - pause: { duration: 5m }
        - setWeight: 40
        - pause: { duration: 5m }
        - setWeight: 60
        - pause: { duration: 5m }
        - setWeight: 80
        - pause: { duration: 5m }
```

- `pause`에 `duration`을 주면 그 시간만큼 기다린 뒤 다음 단계로 넘어간다. 단위는 `s`, `m`, `h`이며 기본값은 초(`s`)다.
- `pause: {}`처럼 `duration`을 생략하면 **무기한 대기**한다. 이때는 사람이 `kubectl argo rollouts promote <rollout>`으로 다음 단계로 넘겨야 한다. 운영에서 "마지막 승격은 사람이" 같은 정책을 만들 때 쓴다.
- `maxSurge`/`maxUnavailable`은 `Deployment`와 같은 의미다. 카나리 파드를 얼마나 더 띄울 수 있는지를 제한한다.

한 가지 중요한 제약이 있다. **트래픽 라우터를 붙이지 않으면 `setWeight`는 "파드 수 비율"로 근사**된다. `replicas: 10`, `setWeight: 20`이면 카나리 파드 2개를 띄워 약 20%를 맞추는 식이다. `replicas: 10`에서 5%를 보내고 싶다면 파드를 0.5개 띄울 수 없으니 정확히 맞출 수 없다. 실제 사용자 트래픽 비율을 정밀하게 제어하려면 `strategy.canary.trafficRouting`에 Istio, NGINX Ingress, AWS ALB, Gateway API 같은 라우터를 연결해야 한다. (이 부분은 분량이 있어 다음 글에서 따로 다루려 한다.)

배포 중 상태는 다음처럼 확인한다.

```bash
kubectl argo rollouts get rollout rollouts-demo --watch
kubectl argo rollouts promote rollouts-demo   # 다음 단계로
kubectl argo rollouts abort rollouts-demo     # 즉시 중단 (카나리 weight 0)
```

`abort`하면 카나리는 0%로 되돌아가고 새 ReplicaSet은 내려간다. 기존 안정 버전은 그대로 서비스된다. 실패한 배포를 "되돌리는" 가장 빠른 방법이 이것이다.

### 3-2. Blue-Green: 한 번에 갈아끼우되, 미리 확인하기

Blue-Green은 두 버전을 동시에 띄워 두고, 검증이 끝나면 트래픽을 한 번에 새 버전으로 옮긴다.

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: rollouts-demo-bg
spec:
  replicas: 4
  revisionHistoryLimit: 2
  selector:
    matchLabels:
      app: rollouts-demo-bg
  template:
    metadata:
      labels:
        app: rollouts-demo-bg
    spec:
      containers:
        - name: rollouts-demo
          image: argoproj/rollouts-demo:blue
          ports:
            - containerPort: 8080
  strategy:
    blueGreen:
      activeService: rollouts-demo-active     # 실제 운영 트래픽 (필수)
      previewService: rollouts-demo-preview   # 새 버전 미리보기 (선택)
      autoPromotionEnabled: false             # 준비 완료 후 자동 승격하지 않음
      scaleDownDelaySeconds: 30               # 승격 후 이전 ReplicaSet 유지 시간
```

동작 순서는 이렇다.

1. 평상시에는 `activeService`와 `previewService`가 같은 ReplicaSet을 가리킨다.
2. `spec.template`이 바뀌면 새 ReplicaSet이 0개로 생성된다.
3. `previewService`가 새 ReplicaSet을 가리키도록 바뀐다. `activeService`는 그대로 이전 버전이다. → 새 버전을 실제 사용자에게 노출하지 않고 접근해서 확인할 수 있다.
4. 새 ReplicaSet의 파드가 모두 준비되면 `autoPromotionEnabled`에 따라 승격한다.
   - `true`(기본값)면 곧바로 `activeService`를 새 ReplicaSet으로 바꾼다.
   - `false`면 승격 직전에 멈춰서 사람이 `promote`할 때까지 기다린다.
5. 승격 후 `scaleDownDelaySeconds`만큼 이전 ReplicaSet을 남겨 둔 뒤 내린다.

`scaleDownDelaySeconds`가 있는 이유가 재미있다. Service의 selector를 바꿔도 각 노드의 iptables/kube-proxy가 갱신되기까지 전파 지연이 있다. 그 사이에 이전 파드를 바로 죽이면, 아직 갱신되지 않은 노드가 죽은 파드로 패킷을 보내 연결이 끊긴다. 그래서 여유 시간을 두고 내리는 것이다. 기본값은 30초이며, 트래픽이 많은 클러스터라면 늘리는 편이 안전하다.

또 하나, `previewReplicaCount`를 지정하면 승격 전에는 새 버전을 소수 파드로만 띄워 비용을 아낄 수 있다. 그리고 AWS ALB Ingress와 Blue-Green을 함께 쓰는 구성은 공식 문서에서 다운타임 위험을 경고한다. ALB 컨트롤러가 타깃 그룹을 원자적으로 바꾸지 못해, 전환 중 안정 타깃 그룹에 파드가 잠시 비는 순간이 생길 수 있기 때문이다. ALB를 쓴다면 Blue-Green보다 Canary 쪽이 안전하다.

두 전략을 정리하면 다음과 같다.

| 구분 | Canary | Blue-Green |
| --- | --- | --- |
| 트래픽 이동 | 비율을 단계적으로 | 검증 후 한 번에 |
| 롤백 | `abort` → 카나리 0% | `abort` → `activeService` 원복 |
| 리소스 | 카나리 파드만큼 추가 | 새 버전 전체(또는 `previewReplicaCount`) 추가 |
| 적합한 경우 | 사용자 영향이 큰 API, 점진적 검증 | 버전 간 전환이 명확한 앱, 빠른 롤백 |

## 4. AnalysisTemplate & AnalysisRun으로 자동 검증·롤백하기

여기서부터가 Argo Rollouts의 진짜 값어치다. 배포 단계마다 **메트릭을 조회해서 성공/실패를 판정**하고, 실패하면 자동으로 중단시킬 수 있다.

- **`AnalysisTemplate`**: "무엇을, 얼마나 자주, 어떤 조건으로 측정할지"를 정의한 템플릿
- **`ClusterAnalysisTemplate`**: 네임스페이스 제한 없이 클러스터 전역에서 쓰는 버전
- **`AnalysisRun`**: 템플릿을 실제로 실행한 인스턴스. Job처럼 결국 종료되며 `Successful` / `Failed` / `Inconclusive` 중 하나가 된다.

Prometheus로 성공률을 보는 예시는 다음과 같다.

```yaml
apiVersion: argoproj.io/v1alpha1
kind: AnalysisTemplate
metadata:
  name: success-rate
spec:
  args:
    - name: service-name
  metrics:
    - name: success-rate
      interval: 1m
      count: 5
      successCondition: result[0] >= 0.95
      failureLimit: 3
      provider:
        prometheus:
          address: http://prometheus.monitoring:9090
          query: |
            {% raw %}sum(rate(
              http_requests_total{service="{{args.service-name}}", code!~"5.."}[1m]
            )) / sum(rate(
              http_requests_total{service="{{args.service-name}}"}[1m]
            )){% endraw %}
```

- `interval`마다 쿼리를 실행하고, `count`만큼 측정한다.
- `successCondition`을 만족하면 성공, `failureLimit` 횟수만큼 어기면 실패로 확정한다.
- `count`를 생략하면 롤아웃이 끝날 때까지 계속 측정하는 백그라운드 분석이 된다. 카나리 단계가 길 때 유용하다.

이 템플릿을 카나리에 붙이는 방법은 두 가지다.

```yaml
  strategy:
    canary:
      analysis:
        templates:
          - templateName: success-rate
        startingStep: 1          # 2번째 단계(40%)부터 분석 시작
        args:
          - name: service-name
            value: rollouts-demo-canary
      steps:
        - setWeight: 20
        - pause: { duration: 2m }
        - setWeight: 40
        - pause: { duration: 10m }
```

첫째는 위처럼 `strategy.canary.analysis`로 **백그라운드 분석**을 붙이는 방법이고, 둘째는 `steps` 안에 `analysis` 스텝을 넣어 특정 단계에서 분석이 끝날 때까지 다음으로 넘어가지 않게 하는 방법이다.

Blue-Green에서는 `prePromotionAnalysis`(승격 전)와 `postPromotionAnalysis`(승격 후)로 나눠 붙인다. 승격 전 분석이 실패하면 새 버전은 `previewService`에만 붙은 채로 남고 `activeService`는 이전 버전을 계속 서비스한다. 즉 사용자는 아무 영향을 받지 않는다.

분석이 실패하면 어떻게 될까? Rollout은 자동으로 abort되고, 카나리 weight는 0으로 돌아가며, Rollout 상태는 `Degraded`가 된다. 사람이 개입하지 않아도 "에러율이 임계치를 넘은 새 버전"이 운영 트래픽을 계속 받는 일은 없어진다. 실패 원인을 고친 뒤에는 `kubectl argo rollouts retry rollout <name>`으로 다시 시도할 수 있다.

처음 도입할 때는 욕심을 내지 않는 편이 좋다. 5xx 비율과 p95 레이턴시 두 개 정도만 보고, `failureLimit`을 3 정도로 두면 충분히 유용하다. 분석 조건이 너무 엄격하면 정상 배포도 자주 멈춘다.

## 5. 마무리: CLI와 대시보드 활용 팁

배포 중에 가장 자주 쓰는 명령은 다음 정도다.

| 명령 | 용도 |
| --- | --- |
| `kubectl argo rollouts get rollout <name> -w` | ReplicaSet·파드 트리를 실시간으로 보기 |
| `kubectl argo rollouts list rollouts` | 네임스페이스의 Rollout 목록 |
| `kubectl argo rollouts status <name>` | 현재 상태 요약 (=`kubectl rollout status` 대체) |
| `kubectl argo rollouts promote <name>` | 다음 단계로 / 승격 |
| `kubectl argo rollouts abort <name>` | 즉시 중단 및 이전 버전으로 |
| `kubectl argo rollouts undo <name>` | 이전 revision으로 되돌리기 |
| `kubectl argo rollouts retry rollout <name>` | 실패한 분석/롤아웃 재시도 |
| `kubectl argo rollouts set image <name> <container>=<image>` | 이미지 교체 (새 revision 시작) |
| `kubectl argo rollouts lint <file>` | 매니페스트 검증 |

대시보드도 기본 제공된다.

```bash
kubectl argo rollouts dashboard
# http://localhost:3100/rollouts
```

`kubectl port-forward` 없이 로컬에서 바로 뜨고, 카나리 비율·AnalysisRun 결과·revision 이력을 그래프로 보여 준다. 장애 대응 중에 "지금 몇 %가 새 버전인가"를 확인할 때 `get -w`보다 빠르다. 공용 환경에 띄울 때는 `--address 0.0.0.0`으로 열고 Service로 감싸면 된다.

Argo CD와 함께 쓴다면 한 가지 주의할 점이 있다. `Rollout`은 CRD이므로 Argo CD가 기본 제공하는 `Deployment`용 health check가 그대로 적용되지 않는다. 최신 Argo CD에는 `Rollout`용 health check가 내장되어 있지만, 버전이 오래된 경우 `argocd-cm`의 `resource.customizations`에 health check(Lua)를 추가해야 `Paused`나 `Progressing` 상태가 `Degraded`로 잘못 표시되지 않는다. 파이프라인(CI)은 그대로 두고, CD 이후의 검증만 Argo Rollouts에 맡기는 구성이 가장 자연스럽다.

정리하면 이렇다.

- `Deployment`는 "파드를 교체한다"까지 책임진다. "새 버전이 괜찮은지 판단한다"는 책임지지 않는다.
- `Rollout`은 `Deployment`의 대체 리소스이며, ReplicaSet을 직접 관리하면서 Service selector를 조작해 트래픽을 조절한다.
- Canary는 `steps`로 비율과 대기를 선언하고, Blue-Green은 `activeService`/`previewService`로 스택을 나눈다.
- `AnalysisTemplate`으로 판정 기준을 선언해 두면, 실패 시 자동 abort까지 사람 손 없이 이어진다.

다음 글에서는 `trafficRouting`으로 Istio/NGINX Ingress를 붙여 실제 사용자 트래픽 비율을 정밀하게 제어하는 방법과, `Experiment`로 baseline과 카나리를 나란히 비교하는 구성을 다뤄 보려 한다.

### 참고

- Argo Rollouts 공식 문서: <https://argo-rollouts.readthedocs.io/>
- Canary 전략: <https://argo-rollouts.readthedocs.io/en/stable/features/canary/>
- Blue-Green 전략: <https://argo-rollouts.readthedocs.io/en/stable/features/bluegreen/>
- Analysis: <https://argo-rollouts.readthedocs.io/en/stable/features/analysis/>
- Kubernetes Deployment: <https://kubernetes.io/docs/concepts/workloads/controllers/deployment/>
