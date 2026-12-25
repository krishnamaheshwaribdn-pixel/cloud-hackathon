# NimbusLab Architecture Diagram

```mermaid
flowchart LR
  A[Student / Admin Browser] -->|HTTPS + JWT| F[React + Vite Frontend<br/>Vercel]
  F -->|REST API| B[Node.js + Express Backend<br/>Render]
  B --> D[(MongoDB Atlas<br/>Users / Hosts / VMs / Events)]
  B --> P[Placement Engine<br/>Best-Fit / First-Fit]
  P --> H[4 simulated physical hosts]
  B --> L[Lifecycle + Migration]
  L --> D
  B --> M[Event-log Metering]
  M --> I[Per-tenant INR Bill]
  B --> Q[/GET health]
```

Export this diagram as PNG or PDF before submitting if the evaluation form requires a standalone image. Mermaid Live Editor: https://mermaid.live/ .
