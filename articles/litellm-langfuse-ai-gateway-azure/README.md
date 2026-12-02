<!-- header:start -->
<p align="center">
  <img src="images/cover.svg" alt="Cover illustration: applications and agents send requests into a central AI gateway hub, which routes them to four AI model providers, while a dashed telemetry line feeds an observability panel that shows traces." width="100%">
</p>

# Building an Enterprise AI Gateway with LiteLLM and Langfuse on Microsoft Azure

*An architectural approach to deploying an AI gateway and observability platform using Azure Kubernetes Service and managed cloud services.*

**Michal Furmankiewicz** · Microsoft Solution Engineer · December 2, 2026 · 8 min read

`Reference architecture` · `AI gateway` · `LLM observability` · `Azure Kubernetes Service`

<sub>Tip: click any diagram to open the full-size vector image.</sub>
<!-- header:end -->

<!-- toc:start -->
<details>
<summary><b>Contents</b></summary>

- [1. Two Components, Complementary Responsibilities](#1-two-components-complementary-responsibilities)
- [2. Reference Architecture on Azure](#2-reference-architecture-on-azure)
- [3. Deploying the Platform](#3-deploying-the-platform)
- [4. Designing for High Availability and Disaster Recovery](#4-designing-for-high-availability-and-disaster-recovery)
- [5. Security and Operational Considerations](#5-security-and-operational-considerations)
- [6. A Practical Starting Point](#6-a-practical-starting-point)
- [Final Thoughts](#final-thoughts)
- [References](#references)

</details>
<!-- toc:end -->

As organizations move from AI experimentation to production, they increasingly need a common infrastructure layer for accessing, managing, and monitoring large language models.

Rather than building these capabilities independently for every AI application, organizations can establish a shared platform based on two open-source technologies: LiteLLM and Langfuse.

Combined with Microsoft Azure infrastructure, these components can provide a foundation for enterprise AI platforms, supporting centralized model access, observability, cost monitoring, and operational governance.

The challenge is not simply getting the components running. It is designing an architecture that can operate reliably at enterprise scale.

> [!NOTE]
> **About this article.** Written from the perspective of Michal Furmankiewicz, Microsoft Solution Engineer. The views are the author's own; this is not official product guidance or a product announcement. LiteLLM and Langfuse are independent open-source projects. Requirements and options reflect their public documentation (Langfuse v4) as of December 2026. Validate them against current documentation before implementation.

## 1. Two Components, Complementary Responsibilities

The architecture separates two important responsibilities.

### LiteLLM: The AI Gateway

LiteLLM provides a unified API layer between applications and different AI model providers. It can support:

- Centralized access to multiple LLM providers, including Azure-hosted models.
- API key management and access controls.
- Request routing, load balancing, and fallback mechanisms.
- Usage tracking, rate limiting, and budget controls.
- A consistent API interface for applications and AI agents.

Applications communicate with LiteLLM rather than integrating directly with each model provider.

### Langfuse: The AI Observability Layer

Langfuse provides visibility into how AI applications behave. Its capabilities include:

- Distributed tracing of LLM and agent interactions.
- Monitoring token consumption, latency, and costs.
- Evaluation and quality measurement.
- Prompt management and experimentation.
- Analysis of application behavior across complex AI workflows.

Together, LiteLLM and Langfuse address two complementary questions: LiteLLM asks how applications securely and consistently access AI models; Langfuse asks how we understand, evaluate, and improve what those applications are doing.

This separation makes it possible to evolve the gateway and observability capabilities independently.

<p align="center">
  <a href="images/fig-01-two-components.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-01-two-components-dark.svg">
    <img src="images/fig-01-two-components.svg" alt="LiteLLM is the AI gateway between applications and model providers: centralized provider access, API key management, routing and fallbacks, usage tracking and budgets, and one consistent API. Langfuse is the AI observability layer: tracing, token, latency and cost monitoring, evaluation, prompt management, and analysis of complex workflows. LiteLLM sends telemetry to Langfuse, and the integration is configured explicitly." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 1.</b> Two components, two questions. LiteLLM sits between applications and model providers; Langfuse receives its telemetry.</sub>
</p>

## 2. Reference Architecture on Azure

A practical implementation can use Azure Kubernetes Service (AKS) as the application hosting layer, combined with managed Azure services for persistent data.

The diagram below illustrates the proposed primary-region and warm-standby disaster recovery topology.

<p align="center">
  <a href="images/fig-02-reference-architecture.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-02-reference-architecture-dark.svg">
    <img src="images/fig-02-reference-architecture.svg" alt="Clients reach the platform through Azure Front Door. The primary region, active across availability zones, contains an Application Gateway ingress, an AKS cluster with LiteLLM, Langfuse Web and Langfuse Workers, and managed data services: PostgreSQL, Azure Managed Redis, ClickHouse and Blob Storage, plus private endpoints, Key Vault and Container Registry. LiteLLM routes requests to AI model providers and sends telemetry to Langfuse. A secondary warm-standby region has its own ingress, AKS deployment and a recovery option for each data service, fed by asynchronous replication. Front Door redirects traffic to it on failover." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 2.</b> LiteLLM + Langfuse v4 reference architecture on Azure: multi-zone primary region, managed data services, private connectivity, and active-passive DR. Conceptual illustration; verify service availability for your tier and region.</sub>
</p>

The architecture follows a straightforward request flow:

1. AI applications and agents send model requests to LiteLLM.
2. LiteLLM authenticates and routes requests to the appropriate AI model endpoints.
3. Model interactions generate telemetry that is sent to Langfuse.
4. Langfuse processes and stores traces, metrics, and evaluation data.
5. Platform teams use Langfuse to analyze performance, quality, and costs.

The telemetry integration must be configured explicitly, for example through LiteLLM's Langfuse integration or application-level instrumentation.

<p align="center">
  <a href="images/fig-03-request-flow.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-03-request-flow-dark.svg">
    <img src="images/fig-03-request-flow.svg" alt="Five steps. One: AI applications and agents send model requests to LiteLLM. Two: LiteLLM authenticates and routes them to the appropriate AI model endpoints. Three: model interactions generate telemetry that is sent to Langfuse, either through LiteLLM's Langfuse integration or application-level instrumentation. Four: Langfuse Web writes events to Blob Storage and queues a reference in Redis. Langfuse Workers read the events and store traces and observations in ClickHouse and transactional data in PostgreSQL. Five: platform teams analyze performance, quality and costs in Langfuse." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 3.</b> The request path and the telemetry path. Langfuse Web persists events to Blob Storage and queues a reference in Redis; Workers process them into ClickHouse and PostgreSQL.</sub>
</p>

### Recommended Azure infrastructure

| Component | Azure infrastructure | Responsibility |
| --- | --- | --- |
| LiteLLM | AKS | AI gateway and model routing |
| Langfuse Web | AKS | UI and observability APIs |
| Langfuse Workers | AKS | Asynchronous telemetry processing |
| PostgreSQL | Azure Database for PostgreSQL | Transactional data and configuration |
| Redis | Azure Managed Redis | Caching and background job queues |
| ClickHouse | ClickHouse Cloud or AKS | Analytical traces and observations |
| Object Storage | Azure Blob Storage | Events, attachments, and large objects |
| Secrets | Azure Key Vault | Sensitive configuration |
| Container Images | Azure Container Registry | Container image management |
| Ingress | Azure Application Gateway | Application access |
| Global Routing | Azure Front Door | Optional regional failover |

This architecture keeps application workloads containerized while reducing operational overhead through managed data services.

Langfuse's [official Azure deployment documentation](https://langfuse.com/self-hosting/deployment/azure) provides a Terraform-based implementation using AKS and supporting infrastructure.

> [!NOTE]
> **Langfuse v4 minimums to size against.** Langfuse documents Redis 7 or later (Valkey 8 or later) with `maxmemory-policy=noeviction`, with Redis 7.2 recommended for v4. Azure Managed Redis is covered by its official support level. Langfuse v4 also needs ClickHouse 25.12 or later. ClickHouse Cloud, ClickHouse BYOC and the ClickHouse Kubernetes Operator are officially supported ways to run it, while the ClickHouse bundled with the Helm chart is community-supported. Check the [Redis](https://langfuse.com/self-hosting/deployment/infrastructure/cache) and [ClickHouse](https://langfuse.com/self-hosting/deployment/infrastructure/clickhouse) pages before you provision.

## 3. Deploying the Platform

There are two reasonable deployment approaches.

<p align="center">
  <a href="images/fig-04-deployment-paths.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-04-deployment-paths-dark.svg">
    <img src="images/fig-04-deployment-paths.svg" alt="Option A, Terraform and Helm, is the recommended starting point for organizations that already operate Kubernetes. Terraform provisions Azure infrastructure and Helm deploys the application components into AKS. Five stages: prepare the Azure foundation, deploy the data services, deploy Langfuse, deploy LiteLLM, and enable production operations. Langfuse provides an Azure Terraform repository and LiteLLM provides Kubernetes and Helm guidance. Third-party Helm charts must be confirmed with platform engineering. Option B, managed Azure infrastructure with containerized applications, minimizes Kubernetes operational complexity, but background workers, networking, deployment model and scaling must be validated." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 4.</b> The two deployment approaches. Terraform and Helm is the recommended starting point for teams that already run Kubernetes.</sub>
</p>

### Option A: Terraform and Helm

This is the recommended starting point for organizations already operating Kubernetes platforms.

Terraform provisions Azure infrastructure, including networking, AKS, databases, storage, and supporting services. Helm deploys the application components into AKS.

1. **Prepare the Azure foundation:** configure networking, private connectivity, identity, Key Vault, and container registry access.
2. **Deploy the data services:** provision PostgreSQL, Redis, ClickHouse, and object storage, with backups and encryption.
3. **Deploy Langfuse:** install Web and Workers, configure dependencies, and validate telemetry ingestion.
4. **Deploy LiteLLM:** configure model endpoints, credentials, gateway policies, and Langfuse integration.
5. **Enable production operations:** configure autoscaling, monitoring, alerting, deployment pipelines, and recovery procedures.

Langfuse provides an [Azure Terraform repository](https://github.com/langfuse/langfuse-terraform-azure), and LiteLLM provides [Kubernetes and Helm deployment guidance](https://docs.litellm.ai/docs/proxy/deploy/helm).

Whether third-party Helm charts are acceptable should be confirmed with the platform engineering team; otherwise, chart review or alternative manifests may be needed.

### Option B: Managed Azure Infrastructure with Containerized Applications

Organizations seeking to minimize Kubernetes operational complexity can evaluate managed container platforms.

Compatibility with background workers, networking, deployment model, and scaling must be validated.

For enterprises standardized on AKS, Terraform and Helm often provide a more consistent operational approach.

## 4. Designing for High Availability and Disaster Recovery

High availability (HA) maintains service continuity during failures within the primary region. Disaster recovery (DR) restores service when the primary region is unavailable. A useful starting point is an availability-zone-aware primary deployment with active-passive regional recovery.

<p align="center">
  <a href="images/fig-05-ha-and-dr.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-05-ha-and-dr-dark.svg">
    <img src="images/fig-05-ha-and-dr.svg" alt="In the primary region, an availability-zone-aware deployment spreads LiteLLM across three zones with three or more replicas, Langfuse Web across three zones with three or more replicas, and Langfuse Workers across two or more replicas with controlled concurrency. Data services are zone redundant: PostgreSQL with zone-redundant high availability, Redis with managed high availability and failover, ClickHouse with multi-zone replication, and Blob Storage with ZRS or GZRS. High availability maintains service during failures inside the region. Disaster recovery restores service in a secondary region when the primary region is unavailable. These are architectural targets, not universal service guarantees." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 5.</b> High availability inside the primary region and disaster recovery across regions.</sub>
</p>

| Component | High Availability | Disaster Recovery |
| --- | --- | --- |
| LiteLLM | 3+ replicas across AZs | Secondary AKS deployment |
| Langfuse Web | 3+ replicas across AZs | Warm standby |
| Langfuse Workers | 2+ replicas; controlled concurrency | Start after data recovery |
| PostgreSQL | Zone-redundant HA | Cross-region replica or restore |
| Redis | Managed HA and failover | Geo-replication if supported, or rebuild |
| ClickHouse | Multi-zone replication | Cross-region replication or restore |
| Blob Storage | ZRS or GZRS | GRS/GZRS, optional read access |
| AKS | Multi-zone node pools | Separate secondary cluster |
| Ingress | Redundant regional ingress | Azure Front Door failover |

These are architectural targets, not universal service guarantees. Actual options depend on service tier, region, and replication support.

> [!NOTE]
> **Redis in the recovery region.** Azure Managed Redis active geo-replication requires every instance in the group to use the same configuration, including the eviction policy (and Langfuse needs `noeviction`). It is eventually consistent, with no service-level agreement on sync time, and it does not support data persistence. Langfuse writes each incoming event to Blob Storage first and keeps only a reference in Redis for queueing, so object storage holds the durable record of incoming telemetry. Test the Redis recovery path explicitly, whether you rely on [geo-replication](https://learn.microsoft.com/en-us/azure/redis/how-to-active-geo-replication) or a rebuild.

### Why active-passive?

For many enterprise AI platforms, active-passive DR balances resilience, cost, and complexity. The primary region runs production workloads across availability zones; the secondary region retains recovery infrastructure and configuration without necessarily running every workload continuously.

1. Activate or scale up secondary infrastructure.
2. Promote or restore persistent data services.
3. Start Langfuse Workers after data dependencies are available.
4. Validate LiteLLM and Langfuse endpoints.
5. Redirect traffic to the recovery environment.

Regional failover is not just an infrastructure operation. Data consistency, background processing, credentials, DNS, and application dependencies must be considered. PostgreSQL, ClickHouse, and Redis may each have different recovery characteristics. Recovery Time Objectives (RTO) and Recovery Point Objectives (RPO) should drive the final architecture.

<p align="center">
  <a href="images/fig-06-failover-sequence.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-06-failover-sequence-dark.svg">
    <img src="images/fig-06-failover-sequence.svg" alt="When the primary region is unavailable, failover runs in order. One: activate or scale up secondary infrastructure. Two: promote or restore persistent data services. Three: start Langfuse Workers after data dependencies are available. Four: validate the LiteLLM and Langfuse endpoints. Five: redirect traffic to the recovery environment. Failover is not just an infrastructure operation: data consistency, background processing, credentials, DNS and application dependencies must be considered. PostgreSQL, ClickHouse and Redis may each recover differently, and RTO and RPO should drive the final architecture." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 6.</b> Active-passive regional failover. Data recovery comes first; Langfuse Workers start only after their data dependencies are available.</sub>
</p>

## 5. Security and Operational Considerations

### Private connectivity

Keep databases, caches, and storage services off public endpoints wherever supported. Use private networking between AKS and supporting services.

### Identity and secrets

Use Microsoft Entra Workload ID and managed identities where supported, with Azure Key Vault for secrets that cannot be replaced by identity-based authentication.

### Independent scaling

Scale LiteLLM, Langfuse Web, and Langfuse Workers independently. Gateway traffic, UI activity, and asynchronous telemetry processing have different performance characteristics.

### Observability of the observability platform

Langfuse monitors AI applications, but the platform itself requires operational monitoring. Azure Monitor and container monitoring can track infrastructure health, resource consumption, availability, and failures.

### Data governance

AI traces can contain prompts, responses, and sensitive business information. Establish retention policies, access controls, encryption, and data-handling requirements before enabling broad telemetry collection.

<p align="center">
  <a href="images/fig-07-security-and-operations.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-07-security-and-operations-dark.svg">
    <img src="images/fig-07-security-and-operations.svg" alt="Five concerns. Private connectivity: keep databases, caches and storage off public endpoints wherever supported and use private networking between AKS and supporting services. Identity and secrets: use Microsoft Entra Workload ID and managed identities where supported, with Azure Key Vault for secrets that identity-based authentication cannot replace. Independent scaling: LiteLLM, Langfuse Web and Langfuse Workers scale separately because gateway traffic, UI activity and asynchronous telemetry processing behave differently. Observability of the observability platform: Azure Monitor and container monitoring track infrastructure health, resource consumption, availability and failures. Data governance: AI traces can contain prompts, responses and sensitive business information, so retention policies, access controls, encryption and data-handling requirements come before broad telemetry collection." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 7.</b> Operating concerns beyond deployment: connectivity, identity, scaling, monitoring and governance.</sub>
</p>

## 6. A Practical Starting Point

For an enterprise platform built around LiteLLM and Langfuse, start with:

- One production AKS cluster distributed across availability zones.
- Dedicated deployments for LiteLLM, Langfuse Web, and Workers.
- Managed PostgreSQL and Redis services.
- ClickHouse Cloud or appropriately operated ClickHouse on AKS.
- Azure Blob Storage for object storage.
- Private networking and centralized secrets management.
- Infrastructure as Code using Terraform.
- A secondary-region recovery design based on agreed RTO and RPO.

ClickHouse deserves particular attention because it is a critical dependency for Langfuse observability. Organizations operating ClickHouse within their own Azure infrastructure should consult the [ClickHouse AKS deployment documentation](https://clickhouse.com/docs/cloud/clickhouse-private/tutorials/deploy-azure).

<p align="center">
  <a href="images/fig-08-practical-starting-point.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-08-practical-starting-point-dark.svg">
    <img src="images/fig-08-practical-starting-point.svg" alt="Eight starting elements: one production AKS cluster across availability zones; dedicated deployments for LiteLLM, Langfuse Web and Workers; managed PostgreSQL and Redis; ClickHouse Cloud or appropriately operated ClickHouse on AKS, which deserves particular attention; Azure Blob Storage; private networking and centralized secrets management; infrastructure as code with Terraform; and a secondary-region recovery design based on agreed RTO and RPO. Start with a highly available single region and a clearly defined active-passive disaster recovery strategy, then evolve as workloads and governance expectations mature." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 8.</b> A practical starting point for an enterprise LiteLLM and Langfuse platform.</sub>
</p>

## Final Thoughts

LiteLLM and Langfuse provide a compelling foundation for building an enterprise AI gateway and observability platform on Microsoft Azure. They centralize model access while preserving visibility into AI application behavior, performance, and cost.

Deploying the tools is only the beginning. The real architectural work involves availability, persistence, recovery, networking, security, and operational ownership. Start with a highly available single-region design supported by a clearly defined active-passive disaster recovery strategy, and evolve as workloads and governance expectations mature.

The objective is not to build the most complex AI infrastructure possible. It is to build a platform that teams can operate, trust, and scale.

## References

- [Langfuse: Deploy on Azure](https://langfuse.com/self-hosting/deployment/azure)
- [Langfuse: Azure Terraform Module](https://github.com/langfuse/langfuse-terraform-azure)
- [ClickHouse: Deploy on Azure AKS](https://clickhouse.com/docs/cloud/clickhouse-private/tutorials/deploy-azure)
- [LiteLLM: Kubernetes and Helm Deployment](https://docs.litellm.ai/docs/proxy/deploy/helm)
- [Langfuse: Self-Hosting Architecture](https://langfuse.com/self-hosting)

### Additional sources for the notes in this article

- [Langfuse: Cache (Redis/Valkey) configuration](https://langfuse.com/self-hosting/deployment/infrastructure/cache): Redis version, eviction policy and Azure Managed Redis support
- [Langfuse: ClickHouse (self-hosted)](https://langfuse.com/self-hosting/deployment/infrastructure/clickhouse): minimum ClickHouse version and support levels
- [Configure active geo-replication for Azure Managed Redis instances](https://learn.microsoft.com/en-us/azure/redis/how-to-active-geo-replication): configuration, consistency and persistence restrictions

---

<sub>The diagrams are conceptual illustrations created for this article. They are not Microsoft, LiteLLM or Langfuse reference diagrams or certified configurations. Product requirements and options reflect public documentation as of December 2026; validate final configurations against current product documentation.</sub>
