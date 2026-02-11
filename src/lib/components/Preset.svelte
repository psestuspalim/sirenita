<script lang="ts">
  import Card from '$/components/Card/Card.svelte';
  import { Button } from '$/components/ui/button';
  import { getSampleDiagrams } from '$/util/mermaid';
  import { updateCode } from '$lib/util/state';
  import { logEvent } from '$lib/util/stats';
  import ShapesIcon from '~icons/material-symbols/account-tree-outline-rounded';

  const extras = {
    'Color Palette': `flowchart TD
    %% Red Class
    classDef red fill:#ffebee,stroke:#ef5350,stroke-width:2px,color:#c62828
    %% Grey Class
    classDef grey fill:#fafafa,stroke:#bdbdbd,stroke-width:2px,color:#757575
    %% Orange Class
    classDef orange fill:#fff3e0,stroke:#ffb74d,stroke-width:2px,color:#ef6c00
    %% Blue Class
    classDef blue fill:#e3f2fd,stroke:#64b5f6,stroke-width:2px,color:#1565c0
    %% Green Class
    classDef green fill:#e8f5e9,stroke:#81c784,stroke-width:2px,stroke-dasharray: 5 5,color:#2e7d32
    %% Dark Red Class
    classDef darkRed fill:#3e2723,stroke:#3e2723,stroke-width:2px,color:#ffffff

    subgraph Activation ["Cascada de Activación"]
        CTX[Toxina Colérica CTX]:::red --> AC[Adenilato Ciclasa]:::grey
        AC --> cAMP[AMPc ↑↑↑]:::grey
        cAMP --> PKA[PKA activa]:::red
    end

    subgraph Apical ["Polo Apical: Célula -> Lumen"]
        direction TB
        PKA -.->|Independiente| SGLT1
        PKA -->|Inactiva| NHE3
        PKA -->|Regula| CFTR
    end

    subgraph Rescue ["Vía de Rescate"]
        style Rescue fill:transparent,stroke:#81c784,stroke-width:2px,stroke-dasharray: 5 5
        SGLT1["SGLT1: Na+/Glucosa"]:::green --> Preservada[Absorción preservada]:::green
    end

    subgraph Absorcion ["Absorción Inhibida"]
        NHE3[Interrupción de NHE3]:::orange --> NaLumen[Na+ acumulado en Lumen]:::orange
    end

    subgraph Secrecion ["Secreción Activa"]
        CFTR[Fosforilación del Dominio R]:::orange --> Apertura[Apertura Sostenida]:::orange
        Apertura --> ClLumen[Eflujo de Cl- al Lumen]:::orange
    end

    subgraph Basolateral ["Polo Basolateral: Sangre -> Célula"]
        NKCC1["NKCC1: Na+/K+/2Cl-"]:::blue --> ClPool[Pool de Cl- Intracelular]:::blue
    end

    ClPool -->|Sustrato disponible| ClLumen

    subgraph Clinical ["Consecuencia Clínica"]
        NaLumen --> Osm[Gradiente Osmótico Luminal ↑↑]:::orange
        ClLumen --> Osm
        Preservada -.->|Atenuación| Osm
        Osm --> H2O[Fuga masiva de H2O]:::orange
        H2O --> Diarrea[DIARREA ARROZOSA]:::darkRed
    end

    Rescue ~~~ Absorcion
    Absorcion ~~~ Secrecion
    `,
    ZenUML: `zenuml
    title Order Service
    @Actor Client #FFEBE6
    @Boundary OrderController #0747A6
    @EC2 <<BFF>> OrderService #E3FCEF
    group BusinessService {
      @Lambda PurchaseService
      @AzureFunction InvoiceService
    }

    @Starter(Client)
    // \`POST /orders\`
    OrderController.post(payload) {
      OrderService.create(payload) {
        order = new Order(payload)
        if(order != null) {
          par {
            PurchaseService.createPO(order)
            InvoiceService.createInvoice(order)      
          }      
        }
      }
    }
    `
  };

  const samples = { ...getSampleDiagrams(), ...extras } as const;
  const loadSampleDiagram = (diagramType: string): void => {
    updateCode(samples[diagramType], {
      resetPanZoom: true,
      updateDiagram: true
    });
    logEvent('loadSampleDiagram', { diagramType });
  };

  const mainDiagrams = [
    'Flowchart',
    'Class',
    'Sequence',
    'Entity Relationship',
    'State',
    'Mindmap'
  ];

  const diagramOrder = [
    ...mainDiagrams,
    ...Object.keys(samples)
      .filter((key) => !mainDiagrams.includes(key))
      .sort()
  ];
</script>

<Card title="Sample Diagrams" isOpen isStackable icon={{ component: ShapesIcon }}>
  <div class="flex h-fit max-h-52 flex-wrap gap-2 overflow-y-auto p-2">
    {#each diagramOrder as sample (sample)}
      <Button
        size="sm"
        class="w-fit min-w-20 flex-grow normal-case"
        onclick={() => loadSampleDiagram(sample)}>
        {sample}
      </Button>
    {/each}
  </div>
</Card>
