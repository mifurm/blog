<!-- header:start -->
<p align="center">
  <img src="images/cover.svg" alt="Cover illustration: an AI core with speech, translation, data, security, infrastructure and agent services sits inside a dashed isolation boundary, while a cloud outside the boundary is disconnected." width="100%">
</p>

# Beyond Data Residency: Architecting Truly Disconnected AI with Azure Local

*An architectural perspective on building AI platforms that remain operational when cloud connectivity is no longer an option.*

**Michal Furmankiewicz** · Microsoft Solution Engineer · November 30, 2026 · 14 min read

`Reference architecture` · `Azure Local` · `Disconnected AI containers` · `Air-gapped operations`

<sub>Tip: click any diagram to open the full-size vector image.</sub>
<!-- header:end -->

<!-- toc:start -->
<details>
<summary><b>Contents</b></summary>

- [Executive summary](#executive-summary)
- [Introduction: Running AI locally is the easy part](#introduction-running-ai-locally-is-the-easy-part)
- [1. Start with isolation requirements, not technology](#1-start-with-isolation-requirements-not-technology)
- [2. Azure Local as the infrastructure foundation](#2-azure-local-as-the-infrastructure-foundation)
- [3. Applying the architecture to a European 112 service](#3-applying-the-architecture-to-a-european-112-service)
- [4. Disconnected containers: What is possible, and what is not](#4-disconnected-containers-what-is-possible-and-what-is-not)
- [5. The real challenge: Operating without the cloud](#5-the-real-challenge-operating-without-the-cloud)
- [6. High availability is not operational independence](#6-high-availability-is-not-operational-independence)
- [7. Understand the tradeoffs](#7-understand-the-tradeoffs)
- [8. A practical implementation approach](#8-a-practical-implementation-approach)
- [Conclusion: Sovereignty is an architectural property](#conclusion-sovereignty-is-an-architectural-property)
- [References](#references)

</details>
<!-- toc:end -->

## Executive summary

This article proposes a reference architecture for AI workloads that must keep processing, management and recovery inside a controlled environment. The design uses Azure Local disconnected operations for infrastructure, supported AKS or virtual machines for applications, disconnected Foundry Tools containers for selected packaged AI capabilities, and Foundry Local for local model inference where supported. The application owns policy enforcement and state; AI services remain replaceable dependencies.

The design is illustrated through a fictional European 112 emergency communications centre. During a multilingual call, locally hosted AI transcribes and translates speech, proposes protocol questions, structures an incident record, and prepares a dispatch recommendation. A human operator remains responsible for every emergency dispatch decision. When external connectivity disappears, the centre must still receive calls, use approved local protocols, authenticate staff, and recover its essential systems. This is a proposed design, not a production deployment or measured performance result.

### Key takeaways

- **Define the isolation level first.** Data residency, disconnected operations and air-gapped deployment are different requirements with different architectures.
- **Run the platform, not just the model.** Identity, licensing, updates, monitoring and recovery must all work without the cloud.
- **Keep AI advisory and bounded.** A deterministic orchestration layer enforces policy and state. AI output is an untrusted proposal; anything urgent, uncertain or out of policy goes to a human.
- **Treat the offline supply chain as architecture.** Images, models, license files and patches need a controlled path across the boundary.
- **Test by disconnecting.** High availability is not operational independence; prove it with deliberate failure exercises.

> [!NOTE]
> **About this article.** Written from the perspective of Michal Furmankiewicz, Microsoft Solution Engineer. The views are the author's own; this is not official product guidance or a product announcement. Validate supported configurations against Microsoft Learn before implementation.

## Introduction: Running AI locally is the easy part

The discussion is no longer just about selecting the right model, choosing between cloud services, or optimizing inference performance. Increasingly, architects are being challenged with a different question: Can we build an AI platform that continues to operate when the cloud is completely unavailable?

At first glance, the answer seems straightforward: deploy models locally, provide compute, and connect everything through internal APIs. But running an AI model without internet connectivity is relatively simple. Operating an entire AI platform independently, including management, identity, licensing, monitoring, updates, and recovery, is a different architectural challenge.

Azure Local and disconnected Microsoft Foundry Tools containers create interesting possibilities for selected AI workloads. Yet running workloads locally is not the same as engineering a genuinely disconnected platform.

## 1. Start with isolation requirements, not technology

Data residency, disconnected operations, and air-gapped deployment are not interchangeable. A workload can keep its data local while relying on external services for control-plane management or authentication. Likewise, surviving a short connectivity interruption does not prove long-term operational independence.

| Requirement | Architectural interpretation |
| --- | --- |
| Local data | Processing and storage stay inside a defined boundary. |
| Local inference | Models and inference runtimes execute on local infrastructure. |
| Connectivity tolerance | Workloads withstand temporary external-service outages. |
| Disconnected infrastructure | Management and essential platform services work locally. |
| Air-gapped environment | No ongoing external network dependency; servicing uses controlled offline transfer. |

<p align="center">
  <a href="images/fig-01-isolation-requirements.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-01-isolation-requirements-dark.svg">
    <img src="images/fig-01-isolation-requirements.svg" alt="Five isolation requirements, ordered by the operational independence they demand: local data, local inference, connectivity tolerance, disconnected infrastructure and air-gapped environment. The first three each list what they do not prove; the last two list what they demand. Meeting one requirement does not imply meeting the next." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 1.</b> Five isolation requirements, ordered by the operational independence they demand, with what each does not prove or demands. Meeting one does not imply meeting the next.</sub>
</p>

Define what must continue working when every external connection is removed. Then design backward from that requirement.

### A fictional European 112 service: the day the connection disappears

Imagine a fictional 112 emergency communications centre serving a multilingual European population. An operator receives a call from a visitor who speaks a language the operator does not understand. The caller describes a possible medical emergency and an uncertain location. Speech-to-text and translation must be fast enough to help the operator, but the transcript is not authoritative. The operator must verify the location and assess the situation using approved protocols.

During the call, a local Call Assist Agent prepares transcription, translation, and structured facts. A Triage Guidance Agent suggests the next approved protocol question; a Dispatch Proposal Agent queries a locally replicated resource-availability feed and prepares options. The call taker checks each recommendation and makes the dispatch decision through the existing computer-aided dispatch system. An Incident Record Agent drafts the report for review. Now suppose the site's external cloud routes fail for several weeks. The centre must continue taking calls, using locally cached approved protocols and available local resources, while operators still authenticate, investigate failures and restore from local backups. No model download or license renewal can be assumed during the outage.

Success is not measured by the number of agents deployed. It is measured by reliable caller assistance within strict latency budgets, correct escalation when uncertainty appears, complete operator authority over dispatch, and sustained essential service during disconnection. For illustration, a 15% reduction in handling time, 30% deflection of clearly eligible non-urgent contacts, and 60% reduction in incident-report drafting effort are evaluation hypotheses, not results. Each must be tested without increasing missed emergencies, incorrect location handling, language disparities, or operator workload.

## 2. Azure Local as the infrastructure foundation

Azure Local provides customer-controlled compute, storage, and networking. Its dedicated disconnected operations mode adds a local control plane and a defined subset of supported Azure capabilities. This mode is distinct from a connected deployment that simply experiences an outage.

A useful separation is infrastructure, application platform, and AI inference. Virtual machines or supported AKS configurations host applications and data services. Disconnected Foundry Tools containers provide selected AI functions; a separate local model runtime can support generative AI where validated. Not every combination of AKS, GPU hardware, and AI runtime is supported in every disconnected release; GPU management in disconnected operations, for example, is documented as a preview feature at the time of writing.

<p align="center">
  <a href="images/fig-02-reference-architecture.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-02-reference-architecture-dark.svg">
    <img src="images/fig-02-reference-architecture.svg" alt="Architecture inside a customer-controlled boundary. An application tier of local applications, an API gateway and application orchestration calls AI services (speech and translation containers and a local model runtime) and receives untrusted proposals. It also owns, reads and writes state in a local data layer of an operational database, documents and objects, and audit and telemetry. Everything runs on the Azure Local platform of AKS or virtual machines, a local control plane, and compute, storage and networking. Status chips mark generally available, preview and approval-gated components." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 2.</b> Conceptual local AI architecture. Verify actual service support and avoid interpreting the diagram as a certified product configuration. Status chips reflect Microsoft announcements and documentation as of November 2026.</sub>
</p>

Separating orchestration from inference is deliberate: AI services should be replaceable components, not deeply embedded application dependencies. This enables independent scaling, versioning, security controls, and failure handling.

### What changed at Ignite 2026, and what it changes in the design

Microsoft's November 17, 2026 Sovereign Private Cloud announcement makes the local stack more complete. Foundry Local, AMD SEV-SNP confidential virtual machines, and GitHub Enterprise Local were announced as generally available on Azure Local. Agent service and guardrails, connected-to-disconnected transition, DocumentDB and Blob Storage were announced in preview; NVIDIA HGX B300 hardware support is expanding. SQL Server is generally available on Azure Local. These are distinct capabilities with distinct support boundaries.

Architecturally, Foundry Local provides a model-inference path separate from packaged disconnected Foundry Tools containers. Preview agent orchestration and local retrieval create options for richer workflows, but production designs should not assume preview components are generally available. Confidential VMs can strengthen protection of data in use on supported processors, but do not replace network isolation or offline lifecycle controls. GitHub Enterprise Local can keep repositories and development artifacts within the local boundary.

Azure Local disconnected operations release 2609 also documented generally available AKS support, Windows node pools, workload identity federation, scheduled backups, and local identity with Azure Key Vault. These developments matter because the operational platform, not just inference, must function independently. Confirm exact release, licensing, hardware, and disconnected feature support for each deployment.

## 3. Applying the architecture to a European 112 service

The 112 example is deliberately fictional and does not describe a national emergency authority or a deployed system. Its purpose is to stress-test the reference architecture against a workload where milliseconds, ambiguity, operator trust, and operational continuity matter. The centre's existing telephony, computer-aided dispatch (CAD), location services, and approved triage protocols remain authoritative. Azure Local hosts the optional assistance layer; losing that layer must not prevent the centre from answering calls or dispatching resources.

<p align="center">
  <a href="images/fig-03-advice-vs-action.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-03-advice-vs-action-dark.svg">
    <img src="images/fig-03-advice-vs-action.svg" alt="Five bounded AI agents in an advisory zone send typed, untrusted proposals to the orchestration application, the deterministic boundary that enforces policy checks, state transitions, typed outputs, freshness and provenance, escalation rules and an audit trail. Only policy-checked proposals reach the operator in the authority zone, who accepts the incident record and approves dispatch in the existing CAD system. A red dashed path shows that the agents have no direct route to CAD." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 3.</b> Advice and action are separated by a deterministic boundary. AI output is an untrusted proposal; only the operator can approve a dispatch, through the existing CAD system.</sub>
</p>

### Five bounded agents, one accountable workflow

| Component | Local function and authority boundary |
| --- | --- |
| Call Assist Agent | Streams speech-to-text, supported translation and structured caller facts. The operator sees original and translated content, uncertainty indicators, and can correct every field. |
| Triage Guidance Agent | Retrieves versioned, locally approved protocols and suggests next questions. It cannot diagnose, overrule a protocol, or choose emergency treatment. |
| Non-Urgent Contact Agent | Handles only pre-authorized, clearly non-emergency scripts. Any urgent, uncertain, unsupported or out-of-policy signal triggers immediate human escalation. It never independently decides that a possible emergency is safe to dismiss. |
| Dispatch Proposal Agent | Reads current, locally available resource status, location and capability; prepares options with data freshness and provenance. Only the operator can approve a dispatch through CAD. |
| Incident Record Agent | Drafts a structured report from authorized call data, marking inferred or uncertain fields. The operator reviews and accepts the final record. |

### Following one call through the architecture

<p align="center">
  <a href="images/fig-04-one-call.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-04-one-call-dark.svg">
    <img src="images/fig-04-one-call.svg" alt="A six-step timeline of a 112 call: receive, understand, verify, guide, propose, and approve and record. For each step, the left lane shows what local AI assistance does and the right lane shows what the operator decides. A local audit trail links recommendations, edits, approvals, model versions and protocol versions to the call." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 4.</b> One call, step by step: what local AI assistance does and what the operator decides.</sub>
</p>

1. **Receive:** The existing 112 telephony platform delivers a live call to the operator and an isolated audio stream to local speech containers; no cloud endpoint is on the critical call path.
2. **Understand:** The Call Assist Agent presents a partial transcript and, if supported and validated, a translation. Language detection and translated content are aids, not a substitute for confirming what the caller said.
3. **Verify:** The application combines caller-provided information with approved location interfaces. Conflicting or stale location signals remain visible and require operator verification.
4. **Guide:** The Triage Guidance Agent proposes the next question from an approved local protocol. The operator decides what to ask and how to interpret the answer.
5. **Propose:** The Dispatch Proposal Agent queries a local, freshness-checked view of response resources. It explains the basis for its suggestion; it has no permission to commit dispatch commands.
6. **Approve and record:** The operator makes the emergency dispatch decision in CAD. The Incident Record Agent drafts the report, which remains pending until operator acceptance. The application links recommendations, edits, approvals, model versions and protocol versions to the call audit trail.

**The architecture's most important control is not an agent guardrail.** It is the deterministic boundary between advice and action. The orchestration application enforces state transitions, policy checks and operator approval; AI outputs are typed, untrusted proposals. A model cannot obtain CAD dispatch permissions simply because it recommends a resource.

### What runs locally, and what remains an external dependency?

Azure Local disconnected operations supplies the local infrastructure and supported management plane. AKS or supported VMs host the orchestration API, policy engine, local databases, telemetry and selected containers. Approved disconnected Foundry Tools containers can provide speech-to-text and text translation; a separately supported Foundry Local model runtime can assist with structured extraction, summarization or drafting. Exact language coverage, real-time streaming performance, GPU requirements and compatibility must be proven for the chosen versions. No assumption should be made that every European language or speech capability is available offline.

Emergency telephony ingress, network routing, location feeds, CAD, and resource-status interfaces are separate integrations that Azure Local does not provide by itself. They must be available within the centre's operational boundary or have explicit degraded-mode procedures. If a location or resource feed becomes stale, the application must expose that fact rather than manufacture certainty.

### When connectivity or AI fails

Consider three failures. First, internet connectivity disappears: local inference and local management continue, using provisioned licenses, models and protocols. Second, a GPU or speech container fails: the operator retains the live call and switches to manual questioning and approved language-assistance procedures. Third, the orchestration application is unavailable: CAD and core telephony remain independently usable. Non-urgent automation is suspended whenever safe classification or escalation cannot be guaranteed. This is graceful degradation, not an assurance that every AI function remains available.

<p align="center">
  <a href="images/fig-05-graceful-degradation.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-05-graceful-degradation-dark.svg">
    <img src="images/fig-05-graceful-degradation.svg" alt="Three failure scenarios, each with what fails, what keeps working and the fallback. Internet connectivity disappears: local inference and management continue, and licenses, models and protocols must be provisioned in advance. A GPU or speech container fails: the operator keeps the live call and uses manual procedures. The orchestration application is unavailable: CAD and core telephony stay usable and non-urgent automation is suspended. Telephony, CAD and trained operators never depend on AI." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 5.</b> Planned degradation for three failures. The centre keeps answering calls and dispatching resources in each case.</sub>
</p>

### Safety, compliance and evaluation

For a European 112 deployment, the design must be assessed under the applicable national emergency communications framework, GDPR, the European Electronic Communications Code and the EU AI Act. The AI Act (Annex III, point 5(d)) explicitly identifies systems used to evaluate and classify emergency calls or dispatch or prioritize emergency first-response services as high-risk use cases. Actual classification, obligations and applicability require a deployment-specific legal and conformity assessment; keeping a human in the loop does not by itself remove high-risk obligations.

Safety controls include purpose-limited processing of recordings and transcripts; role-based access; retention and deletion rules; local audit trails; protocol and model versioning; human override; protection against automation bias; language-specific testing; security and resilience testing; and documented escalation. Test representative accents, noisy calls, code-switching and languages such as Finnish, Swedish, Sámi, English, Russian and Arabic only where they are in the service scope and supported by validated local models. Unsupported languages must trigger an approved alternative, not a silent fallback.

Evaluate the proposed 15% handling-time reduction, 30% eligible non-urgent deflection and 60% reporting-effort reduction as hypotheses against a measured baseline. Pair productivity measures with safety gates: missed emergency rate, false non-urgent classification, location accuracy, translation error severity, protocol adherence, p95 end-to-end latency, dispatch approval completeness, audit coverage and failover recovery. No productivity target justifies a deterioration in emergency safety or equitable language access.

## 4. Disconnected containers: What is possible, and what is not

Selected Microsoft Foundry Tools containers can run without ongoing connectivity to Azure, including certain speech and translation capabilities. Availability depends on the specific service. Disconnected operation requires Microsoft approval, eligible commitment-tier licensing, and provisioned license artifacts.

Three constraints matter. First, disconnected does not mean unrestricted: cloud-hosted services are not automatically available offline. Second, speech or translation containers do not themselves provide a large language model; generative AI needs a separately validated model runtime, artifacts, and hardware. Third, local execution does not remove the need to manage images, licenses, security updates, and model versions. A new image version can also require a new license file, so plan to import images and licenses together.

## 5. The real challenge: Operating without the cloud

Ask the uncomfortable questions early. What happens if an identity provider cannot be reached? Can administrators recover infrastructure without Azure connectivity? How are licenses renewed? How do we introduce patched images, audit the import, and roll back a broken model?

In a truly disconnected architecture, these are not secondary operational concerns. They are core design requirements. A controlled software supply chain should prepare artifacts in an approved environment, validate integrity and compatibility, transfer them through an authorized boundary, and deploy from a local registry. Microsoft's own disconnected components follow this pattern: Foundry Local on Azure Local, for example, is installed from an expansion pack and loads models from a local registry that model expansion packs populate.

<p align="center">
  <a href="images/fig-06-offline-lifecycle.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-06-offline-lifecycle-dark.svg">
    <img src="images/fig-06-offline-lifecycle.svg" alt="A seven-step offline artifact lifecycle across an isolation boundary. In the external preparation zone: approved sources, security validation and a signed offline package. After an approved transfer, in the isolated environment: controlled import, a local artifact registry, local deployment with rollback to the last known-good version, and local monitoring." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 6.</b> Example offline artifact lifecycle. The transfer mechanism, signing, malware scanning, and audit controls must follow local security policy.</sub>
</p>

Local identity, monitoring, logging, backups, and recovery procedures must work independently. For disconnected operations, identity integrates with a local Active Directory and AD FS rather than Microsoft Entra ID. Container licenses should be tracked as operational dependencies, with documented renewal and replacement procedures. An inference service is not operationally independent if its licensing lifecycle has been overlooked.

## 6. High availability is not operational independence

Resilience must be designed across distinct failure domains: node failure, storage failure, GPU exhaustion, inference service outage, site failure, and loss of connectivity. Multiple container replicas can improve availability only if sufficient independent capacity exists. A second site adds resilience only when essential local dependencies are also duplicated.

<p align="center">
  <a href="images/fig-07-independent-sites.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-07-independent-sites-dark.svg">
    <img src="images/fig-07-independent-sites.svg" alt="Two identical self-contained sites, A and B, each with application services, local AI inference, local data and Azure Local infrastructure. There is no essential dependency between the sites. An optional, approved replication link connects only their local data layers." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 7.</b> Two autonomous processing sites. Replication is optional and must be explicitly permitted by the isolation model.</sub>
</p>

If a site must operate independently, it cannot depend on another site for essential processing, identity, management, data, model artifacts, or licensing. Capacity plans should include degraded operation, peak concurrency, model memory, GPU utilization, and recovery time objectives.

## 7. Understand the tradeoffs

| Dimension | What we gain | What we accept |
| --- | --- | --- |
| Data control | Local inference and storage | Local protection responsibility |
| Connectivity | External inference independence | Offline lifecycle complexity |
| Performance | Short local network path | Fixed installed hardware capacity |
| Scalability | Dedicated predictable capacity | Procurement and capacity planning |
| AI capabilities | Selected local services | Smaller supported portfolio |
| Resilience | Potential autonomous operation | Duplicated recovery infrastructure |
| Governance | Customer-controlled boundaries | Local security and observability |
| Cost | Control over capacity allocation | Hardware, licensing, operations |

GPU capacity deserves special attention. Model selection, quantization, concurrency, memory consumption, and latency become first-order design parameters. A platform that performs well at normal load but cannot survive a failed GPU node may not meet its availability target.

## 8. A practical implementation approach

1. **Prove the isolation model.** Document allowed connections, required local dependencies, and the servicing boundary.
2. **Validate product support.** Confirm eligibility for disconnected operations itself (for example agreement, support plan, approval and a dedicated management cluster on supported hardware), plus Azure Local release, hardware, AKS or VM support, GPUs, container eligibility, and licenses.
3. **Build the minimum viable platform.** Establish local identity, networking, storage, artifact registry, monitoring, and backup.
4. **Introduce AI incrementally.** Start with one supported container or model runtime and measure performance and lifecycle behavior.
5. **Test failure deliberately.** Remove connectivity, stop inference services, fail nodes, and restore from backups.

<p align="center">
  <a href="images/fig-08-implementation-path.svg">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/fig-08-implementation-path-dark.svg">
    <img src="images/fig-08-implementation-path.svg" alt="A five-step implementation path: prove the isolation model, validate product support, build the minimum viable platform, introduce AI incrementally and test failure deliberately. An acceptance exercise disconnects every external route and verifies local sign-in, inference throughput and latency, failover, restoration from backup, artifact import with integrity checks and license recovery, while measuring requests per minute, p95 latency, time to restore, recovery-point loss, operator actions and cost per request." width="100%">
  </picture>
  </a>
  <br>
  <sub><b>Figure 8.</b> Implementation path and acceptance exercise. Pass or fail and operational effort are recorded for every case.</sub>
</p>

### How to validate the proposed design

A useful architecture article should distinguish design intent from proven behavior. Run an acceptance exercise that disconnects all external routes and verifies: local sign-in and authorization; inference throughput and tail latency; failover after losing a node or GPU; restoration from local backup; artifact import with integrity checks; and recovery from an expired or invalid license. Record pass/fail results and operational effort for each case.

Measure successful requests per minute, p95 inference latency, time to restore service, recovery-point loss, operator actions required, and cost per processed request. Compare these against a connected alternative, including hardware utilization and the cost of duplicated site capacity. Do not claim sovereignty or resilience from a product label alone.

## Conclusion: Sovereignty is an architectural property

Azure Local and disconnected Foundry Tools containers offer a foundation for selected locally executed AI capabilities. But sovereignty, resilience, and operational independence cannot be delivered by selecting a single product. They emerge from decisions about processing boundaries, identity, model updates, capacity, management, and recovery.

The real measure of a disconnected AI architecture is not whether it can run without the cloud. It is whether it can continue to operate, be managed, and recover when the cloud is no longer available.

## References

### Microsoft documentation

- [Disconnected operations for Azure Local overview](https://learn.microsoft.com/en-us/azure/azure-local/manage/disconnected-operations-overview): supported services and eligibility criteria
- [What's new in Azure Local disconnected operations](https://learn.microsoft.com/en-us/azure/azure-local/manage/disconnected-operations-whats-new?view=azloc-2609): release 2609 notes
- [AKS on Azure Local with disconnected operations](https://learn.microsoft.com/en-us/azure/aks-hybrid-edge/local/disconnected-operations/overview)
- [Plan your identity for disconnected operations on Azure Local](https://learn.microsoft.com/en-us/azure/azure-local/manage/disconnected-operations-identity)
- [Manage GPU fabric resources in Azure Local disconnected operations (preview)](https://learn.microsoft.com/en-us/azure/azure-local/manage/disconnected-operations-gpu-manage-fabric-resources)
- [Use Foundry Tools containers in disconnected environments](https://learn.microsoft.com/en-us/azure/ai-services/containers/disconnected-containers): approval, commitment-tier licensing and license files
- [Disconnected container FAQ](https://learn.microsoft.com/en-us/azure/ai-services/containers/disconnected-container-faq)
- [Foundry Local on Azure Local in disconnected environments overview](https://learn.microsoft.com/en-us/azure/azure-sovereign-clouds/private/foundry-local/disconnected-operations/concept-overview)
- [What's new with Sovereign Private Cloud at Microsoft Ignite 2026](https://techcommunity.microsoft.com/blog/azurearcblog/whats-new-with-sovereign-private-cloud-at-microsoft-ignite-2026/4573886): announcement of November 17, 2026

### Regulation

- [EU AI Act, Regulation (EU) 2024/1689, consolidated text](https://eur-lex.europa.eu/eli/reg/2024/1689): Annex III, point 5(d), emergency first-response systems
- [General Data Protection Regulation, Regulation (EU) 2016/679](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- [European Electronic Communications Code, Directive (EU) 2018/1972](https://eur-lex.europa.eu/eli/dir/2018/1972/oj)

---

<sub>The diagrams are conceptual illustrations created for this article. They are not Microsoft reference diagrams or certified configurations. Product status labels reflect announcements and documentation as of November 2026; validate final configurations against current product documentation.</sub>
