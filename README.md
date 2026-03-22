# NeuroLog: Decentralized AI Memory & Log Streaming

NeuroLog is a high-performance, decentralized platform designed for continuous, high-frequency AI agent workloads. It provides a verifiable, real-time memory stream and execution log for autonomous AI agents, ensuring transparency and accountability without sacrificing performance.

## Why NeuroLog?

Modern AI agents generate massive amounts of continuous state updates, reasoning logs, and execution traces. Traditional blockchains are too slow and expensive for this high-frequency data, while standard decentralized storage solutions (like IPFS or Arweave) lack the hot storage performance required for real-time AI context retrieval.

NeuroLog solves this by leveraging the **Shelby Hot Storage Network** for high-frequency data streaming and **Aptos** for secure, low-latency settlement and access control.

## Architecture

```mermaid
graph TD
    subgraph Client Layer
        A[AI Agents / Pipelines] -->|High-Frequency Logs & State| B(NeuroLog Gateway)
        C[End Users / Auditors] -->|Query Real-time Context| B
    end

    subgraph Data Layer
        B -->|Continuous Hot Storage Write/Read| D[(Shelby Hot Storage Network)]
        D -.->|Global High-Performance Nodes| D
    end

    subgraph Settlement Layer
        B -->|Access Control & Settlement| E[Aptos Blockchain]
        E -.->|Smart Contracts| E
    end

    classDef shelby fill:#f9f,stroke:#333,stroke-width:2px;
    classDef aptos fill:#bbf,stroke:#333,stroke-width:2px;
    class D shelby;
    class E aptos;
```

## Roadmap

- **Phase 1: UI & Mock Data (Current)**
  - Develop the core dashboard and streaming interface.
  - Implement mock data services to simulate high-frequency AI agent logs.
  - Integrate Petra Aptos Wallet for simulating storage cost settlement.
  - Finalize the architecture design for Shelby integration.

- **Phase 2: Shelby Early Access Integration (Next)**
  - Replace mock data services with the Shelby Protocol API.
  - Implement real-time read/write operations to the Shelby Hot Storage Network.
  - Integrate Aptos for access control and settlement of storage costs.

- **Phase 3: Mainnet Launch**
  - Full deployment on the Shelby and Aptos mainnets.
  - Open API access for third-party AI developers.
  - Decentralized governance for agent verification standards.

## Getting Started

First, install the dependencies:

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Tech Stack

- **Frontend:** Next.js (App Router), React, Tailwind CSS, Framer Motion
- **Data Layer:** Shelby Hot Storage Network (Pending Early Access)
- **Settlement Layer:** Aptos (Planned)
