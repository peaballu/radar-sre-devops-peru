// Radar de guardia · curaduría editorial de las vacantes.
// Los metadatos de origen (título original, URL, fecha, empresa) se añaden en build.js
// desde src/source-meta.json, que sale directamente de la respuesta de Apify.
// Aquí solo va lo revisado a mano: categoría, modalidad, resumen, requisitos y stack.

const QUERIES = [
  { q: "DevOps", runId: "dJsHGUzoqyTkGEzXc", datasetId: "1mRTWzQfFRs5brADI" },
  { q: "SRE", runId: "Xdg4CYt3BNfBke38w", datasetId: "i5mm1oAh6O2bsCINA" },
  { q: "Site Reliability Engineer", runId: "ScnDhHr28RTKHet2D", datasetId: "Oot06sXSeZKYEwQVp" }
];

const TAG_GROUPS = [
  { name: "Nube", tags: ["AWS", "Azure", "Google Cloud", "Cloud"] },
  { name: "Contenedores y sistemas", tags: ["Kubernetes", "OpenShift", "Docker", "EKS", "AKS", "Linux", "Windows Server", "Cilium", "GKE"] },
  { name: "Infraestructura como código", tags: ["Terraform", "Bicep", "ARM templates", "CloudFormation", "AWS CDK", "Pulumi", "Ansible", "Puppet", "Chef", "Salt", "Helm", "Kustomize", "IaC"] },
  { name: "Entrega y operación", tags: ["CI/CD", "Azure DevOps", "GitHub Actions", "GitLab CI", "Jenkins", "FluxCD", "Git", "GitHub", "Jira", "ServiceNow", "APIOps", "Argo CD", "Cloud Build", "Artifactory"] },
  { name: "Observabilidad y fiabilidad", tags: ["Prometheus", "Grafana", "Datadog", "OpenTelemetry", "Dynatrace", "Splunk", "New Relic", "Azure Monitor", "Application Insights", "Log Analytics (KQL)", "CloudWatch", "Loki", "Tempo", "Stackdriver", "SLO/SLI"] },
  { name: "Lenguajes y scripting", tags: ["Python", "Bash", "PowerShell", "TypeScript", "Go", "Java", "SQL"] },
  { name: "Datos, ML e IA", tags: ["PostgreSQL", "MySQL", "Aurora RDS", "BigQuery", "Kafka", "SQL Server", "MongoDB Atlas", "Databricks", "Apache Spark", "MLflow", "Kubeflow", "DBT", "FastAPI", "SageMaker", "Vertex AI", "Azure ML", "MLOps", "AIOps", "Cursor", "Claude Code", "Copilot"] },
  { name: "Seguridad e identidad", tags: ["SAST", "SCA", "DAST", "OWASP", "SonarQube", "Kiuwan", "GitHub Advanced Security", "Entra ID", "IAM"] },
  { name: "Certificaciones", tags: ["AZ-400"] }
];

const JOBS = [
  {
    id: "4497035505",
    title: "DevOps Engineer (Azure) – Remoto",
    company: "BairesDev",
    location: "Perú",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "100% remoto desde cualquier lugar.",
    experience: "4+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Diseña y automatiza despliegues de aplicaciones cloud-native en el ecosistema Microsoft: pipelines en Azure DevOps, infraestructura con AKS y funciones serverless, identidad con Entra ID y monitoreo de servicios Azure.",
    requirements: [
      "4+ años de experiencia en DevOps, ingeniería cloud o sistemas.",
      "Gestionar y automatizar servicios Azure como AKS, App Service y Functions, con CI/CD en Azure DevOps.",
      "Infraestructura como código con Terraform, plantillas ARM o Bicep, y control de accesos con Entra ID.",
      "Configurar monitoreo y alertas para los servicios de Azure.",
      "Inglés avanzado para coordinar con equipos globales."
    ],
    stack: ["Azure", "Azure DevOps", "AKS", "Terraform", "Bicep", "ARM templates", "Entra ID"],
    salaryNote: "Sin monto. La oferta menciona «excellent compensation in USD» o en moneda local, sin cifras."
  },
  {
    id: "4504489370",
    title: "Senior DevOps Engineer – Remoto",
    company: "BairesDev",
    location: "Cajamarca, Perú",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "100% remoto desde cualquier lugar.",
    experience: "5+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Lidera iniciativas DevOps con foco en automatización, infraestructura cloud escalable y entornos Kubernetes. El rol incluye pipelines CI/CD avanzados, monitoreo, respuesta a incidentes, seguridad e IaC, además de mentoría a perfiles junior.",
    requirements: [
      "5+ años de experiencia en DevOps.",
      "Diseñar y mantener pipelines CI/CD avanzados, con pruebas automatizadas y revisiones de código.",
      "Arquitectura y operación de infraestructura cloud escalable y entornos Kubernetes complejos.",
      "Implementar monitoreo, respuesta a incidentes, seguridad, cumplimiento e infraestructura como código.",
      "Inglés avanzado y criterio para elegir la solución técnica adecuada en cada caso."
    ],
    stack: ["Kubernetes", "CI/CD", "IaC"],
    salaryNote: "Sin monto. La oferta menciona «excellent compensation in USD» o en moneda local, sin cifras."
  },
  {
    id: "4505487724",
    title: "Senior Site Reliability Engineer (SRE) – Remoto",
    company: "BairesDev",
    location: "Perú",
    category: "SRE",
    modality: "Remoto",
    modalityDetail: "100% remoto desde cualquier lugar.",
    experience: "5+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Responsable de la fiabilidad, observabilidad y resiliencia de sistemas críticos en entornos multiclúster. Define SLO/SLI, gestiona presupuestos de error, lidera revisiones posincidente y automatiza la operación con IaC y CI/CD.",
    requirements: [
      "5+ años en Site Reliability Engineering o ingeniería de infraestructura.",
      "Kubernetes a fondo: operadores, autoscaling y gestión de múltiples clústeres.",
      "Ingeniería de pipelines CI/CD e infraestructura como código con Terraform y Helm.",
      "Observabilidad con Prometheus, Grafana, Datadog u OpenTelemetry; SLO/SLI, presupuestos de error y postmortems.",
      "Seguridad cloud y endurecimiento de IAM; inglés avanzado."
    ],
    stack: ["Kubernetes", "Terraform", "Helm", "CI/CD", "Prometheus", "Grafana", "Datadog", "OpenTelemetry", "IAM", "SLO/SLI"],
    salaryNote: "Sin monto. La oferta menciona «excellent compensation in USD» o en moneda local, sin cifras."
  },
  {
    id: "4504608033",
    title: "Site Reliability Engineer (AWS & EKS) – Remoto",
    company: "BairesDev",
    location: "Lima, Perú",
    category: "SRE",
    modality: "Remoto",
    modalityDetail: "100% remoto desde cualquier lugar.",
    experience: "4+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Aplica disciplina de ingeniería a la operación de servicios cloud: define objetivos de nivel de servicio, opera cargas contenerizadas en EKS, construye observabilidad, lidera respuesta a incidentes y automatiza tareas repetitivas.",
    requirements: [
      "4+ años en SRE o ingeniería DevOps.",
      "Diseño y operación de infraestructura en AWS, con cargas de producción en Amazon EKS.",
      "Sólidos conocimientos de Linux, redes, herramientas de monitoreo e infraestructura como código.",
      "Definir SLO, construir observabilidad con métricas, logs y trazas, y dirigir postmortems sin culpa.",
      "Automatizar tareas operativas con scripting e IaC; inglés avanzado."
    ],
    stack: ["AWS", "EKS", "Kubernetes", "Linux", "IaC", "SLO/SLI"],
    salaryNote: "Sin monto. La oferta menciona «excellent compensation in USD» o en moneda local, sin cifras."
  },
  {
    id: "4493908488",
    title: "DevSecOps Engineer",
    company: "Banco de Crédito BCP",
    location: "Chorrillos, Lima",
    category: "DevSecOps",
    modality: "No especificado",
    modalityDetail: "La descripción no declara modalidad; ubicación Chorrillos, Lima.",
    experience: "2+ años como DevSecOps",
    contract: "Tiempo completo",
    contractDetail: "Ingreso a planilla; bonos por desempeño y participación en utilidades.",
    summary: "Rol de DevSecOps en banca para evolucionar la plataforma DevOps del BCP: automatización de pipelines con GitHub Actions, aprovisionamiento con IaC, creación de plantillas y librerías, y soporte a la estabilidad de los pipelines de testing.",
    requirements: [
      "Bachiller en Ingeniería de Sistemas, Computación, Informática, Software, Electrónica o afín; 2+ años como DevSecOps.",
      "GitHub y GitHub Actions indispensables; pipelines CI/CD y automatización de workflows en Jira Cloud.",
      "Azure, Linux con shell scripting y Bash, Ansible, Docker, Git/BitBucket, Jenkins, Artifactory, SonarQube y Jira.",
      "Infraestructura como código y manejo de bases de datos relacionales (DML/DDL básico).",
      "Deseables: Terraform, Python, Groovy, automatización de pruebas y frameworks ágiles como Scrum o Kanban."
    ],
    stack: ["Azure", "GitHub Actions", "CI/CD", "Docker", "Linux", "Bash", "Ansible", "Jenkins", "Terraform", "Python", "SonarQube", "Jira"],
    salaryNote: "Sin monto. Menciona «compensación competitiva», bonos por desempeño y utilidades."
  },
  {
    id: "4505401943",
    title: "Especialista DevOps",
    company: "IDM Technology",
    location: "San Isidro, Lima",
    category: "DevOps",
    modality: "Híbrido",
    modalityDetail: "Híbrido, según los beneficios de la oferta; no precisa cuántos días de oficina.",
    experience: "5+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Aprovisiona y mantiene infraestructura cloud y on-premise, implementa pipelines CI/CD con GitHub Actions y gestiona IaC con Terraform. También apoya la resolución de incidentes y capacita en prácticas y métricas DevSecOps.",
    requirements: [
      "Técnico, egresado o bachiller en Ingeniería de Sistemas, Software o afines; 5+ años como DevOps o DevSecOps.",
      "Linux, Docker y Kubernetes; infraestructura como código con Terraform o similar.",
      "Pipelines CI/CD con GitHub Actions; aprovisionamiento cloud (preferentemente Azure) y on-premise.",
      "Monitoreo con Prometheus o Grafana, redes, seguridad OWASP y escaneo SAST, SCA y DAST.",
      "Autenticación, autorización, criptografía y Scrum. Deseables: AZ-900, AZ-104, AZ-400, DevOps Foundation o DevSecOps Foundation."
    ],
    stack: ["Azure", "Linux", "Docker", "Kubernetes", "Terraform", "GitHub Actions", "CI/CD", "Prometheus", "Grafana", "SAST", "SCA", "DAST"],
    salaryNote: "Sin monto. Solicita indicar pretensiones salariales al postular."
  },
  {
    id: "4505401935",
    title: "Especialista DevOps Senior (Seguros)",
    company: "IDM Technology",
    location: "San Isidro, Lima",
    category: "DevOps",
    modality: "Híbrido",
    modalityDetail: "Híbrido, según los beneficios de la oferta; no precisa cuántos días de oficina.",
    experience: "5+ años",
    contract: "Tiempo completo",
    contractDetail: "Contrato en planilla; oportunidad de crecimiento y beneficios de atención psicológica y nutricional.",
    summary: "Vacante senior para una compañía del sector seguros: administra infraestructura cloud y on-premise, construye pipelines CI/CD e IaC, apoya incidentes y forma a los equipos en métricas y prácticas DevSecOps.",
    requirements: [
      "Técnico, egresado o bachiller en Ingeniería de Sistemas, Software o afines; 5+ años como DevOps o DevSecOps.",
      "Linux, Docker y Kubernetes; infraestructura como código con Terraform o similar.",
      "Pipelines CI/CD con GitHub Actions; aprovisionamiento cloud (preferentemente Azure) y on-premise.",
      "Monitoreo con Prometheus o Grafana, redes, seguridad OWASP y escaneo SAST, SCA y DAST.",
      "Autenticación, autorización, criptografía y Scrum. Deseables: AZ-900, AZ-104, AZ-400, DevOps Foundation o DevSecOps Foundation."
    ],
    stack: ["Azure", "Linux", "Docker", "Kubernetes", "Terraform", "GitHub Actions", "CI/CD", "Prometheus", "Grafana", "SAST", "SCA", "DAST"],
    salaryNote: "Sin monto. Solicita indicar pretensiones salariales al postular; contrato en planilla."
  },
  {
    id: "4503146244",
    title: "Senior DevOps / Platform Engineer – Remoto",
    company: "Kake",
    location: "Perú",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "100% remoto con solapamiento total obligatorio con PST (hora del Pacífico de EE. UU.).",
    experience: "Senior (sin años explícitos)",
    contract: "Contrato",
    contractDetail: "La oferta no precisa duración.",
    summary: "Construye y escala la plataforma detrás de experiencias de entretenimiento inmersivas: infraestructura como código con Pulumi y TypeScript, Kubernetes con FluxCD, CI/CD en GitHub Actions y observabilidad con Grafana, Loki y Prometheus.",
    requirements: [
      "Dominio de AWS (IAM, VPC, S3, EC2, EKS, security groups) y fundamentos de Kubernetes, incluidas redes e ingress.",
      "Infraestructura como código con Pulumi en TypeScript; CI/CD con GitHub Actions.",
      "Docker, Helm, Kustomize, FluxCD y conexión segura de servicios gestionados como MongoDB Atlas a Kubernetes.",
      "Observabilidad con Grafana, Loki y Prometheus; redes (DNS, balanceadores, ingress controllers).",
      "Solapamiento completo con PST; deseable experiencia con build y release de aplicaciones TypeScript y Rust."
    ],
    stack: ["AWS", "Kubernetes", "Pulumi", "TypeScript", "GitHub Actions", "Docker", "Helm", "Kustomize", "FluxCD", "Grafana", "Loki", "Prometheus", "MongoDB Atlas"],
    salaryNote: "Sin monto. Menciona «competitive pay in USD»."
  },
  {
    id: "4505460200",
    title: "Ingeniero DevOps Junior",
    company: "Manantial Tecnológico",
    location: "Lima, Perú",
    category: "DevOps",
    modality: "Híbrido",
    modalityDetail: "Híbrido: 3 días por semana en la oficina del cliente en Lima; lunes a viernes de 8:30 a 18:30.",
    experience: "6 meses–1 año",
    contract: "Tiempo completo",
    contractDetail: "Contrato inicial de 6 meses en planilla; EPS cubierta al 50 %.",
    summary: "Rol junior con mentoría para automatizar pipelines CI/CD de microservicios y APIs, desplegar aplicaciones en contenedores y vigilar producción. Incluye una semana de guardia al mes, aproximadamente.",
    requirements: [
      "Egresado o bachiller en Ingeniería de Sistemas, Software, Informática o afín; de 6 meses a 1 año en DevOps, cloud, infraestructura o desarrollo (prácticas cuentan).",
      "Bases de CI/CD, Docker, Kubernetes y alguna nube: Google Cloud, Azure o AWS.",
      "Git, Linux y scripting, idealmente en Python.",
      "Deseables: Azure DevOps, Terraform, herramientas de monitoreo, CI/CD para Flutter, nociones de Java o Spring Boot y certificación cloud.",
      "Disponibilidad para el esquema híbrido en Lima y guardias de una semana al mes."
    ],
    stack: ["Docker", "Kubernetes", "CI/CD", "Git", "Linux", "Python", "Google Cloud", "Azure", "AWS", "Azure DevOps", "Terraform"],
    salaryNote: "Sin monto. Indica planilla desde el primer día, contrato inicial de 6 meses y beneficios de ley."
  },
  {
    id: "4496243234",
    title: "Senior CloudOps Engineer",
    company: "Paysafe",
    location: "Lima Metropolitana",
    category: "CloudOps",
    modality: "No especificado",
    modalityDetail: "La descripción no declara modalidad; ubicación Lima Metropolitana.",
    experience: "3+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Administra y optimiza la plataforma cloud de pagos de Paysafe: monitoreo de rendimiento y seguridad, configuración de servidores y redes cloud, despliegues automatizados con IaC, automatización de procesos y documentación operativa.",
    requirements: [
      "Título en Ingeniería de Sistemas, Computación, Informática o afín; más de 3 años como administrador de sistemas, SRE o similar.",
      "AWS, servidores Windows y Linux, y bases de datos SQL Server, PostgreSQL y MySQL.",
      "Automatización con Bash o PowerShell; IaC con Terraform o AWS CloudFormation; Docker y Kubernetes.",
      "CI/CD con Jenkins y pipelines; ticketing con Zendesk o ServiceNow; inglés fluido.",
      "Deseable experiencia en pagos, e-commerce o canales digitales."
    ],
    stack: ["AWS", "Linux", "Windows Server", "Terraform", "CloudFormation", "Docker", "Kubernetes", "Jenkins", "Bash", "PowerShell", "PostgreSQL", "MySQL", "Aurora RDS", "BigQuery", "SQL Server", "ServiceNow"],
    salaryNote: "Sin monto. Menciona «competitive salary» y beneficios: seguro de salud privado, seguro oncológico, seguro de vida y 30 días de vacaciones."
  },
  {
    id: "4496225871",
    title: "CloudOps Engineer",
    company: "Paysafe",
    location: "Lima Metropolitana",
    category: "CloudOps",
    modality: "Híbrido",
    modalityDetail: "Híbrido: 3 días por semana en oficina y 2 días remotos.",
    experience: "3+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Da soporte continuo y optimiza la plataforma cloud de pagos: monitorea hosts, servicios y aplicaciones, configura la plataforma, despliega infraestructura como código, automatiza procesos y mantiene documentación e inventario de servicios.",
    requirements: [
      "Título en Ingeniería de Sistemas, Computación, Informática o afín; más de 3 años como administrador de sistemas, SRE o similar.",
      "Inglés intermedio a avanzado y habilidades de comunicación, gobernanza y trabajo bajo presión.",
      "Deseable, aunque la oferta lo marca como no obligatorio: AWS, Windows/Linux, SQL Server, PostgreSQL, MySQL, Bash, PowerShell, Terraform, CloudFormation, Docker, Kubernetes, GitLab CI, Zendesk o ServiceNow.",
      "El CV debe enviarse en inglés.",
      "Disponibilidad para el esquema híbrido de 3 días en oficina y 2 remotos."
    ],
    stack: ["AWS", "Linux", "Windows Server", "Terraform", "CloudFormation", "Docker", "Kubernetes", "GitLab CI", "Bash", "PowerShell", "PostgreSQL", "MySQL", "Aurora RDS", "BigQuery", "SQL Server", "ServiceNow"],
    salaryNote: "Sin monto. Menciona «competitive salary» y beneficios: seguro de salud privado, seguro oncológico, seguro de vida y 30 días de vacaciones."
  },
  {
    id: "4503134540",
    title: "DevOps Engineer AWS – Terraform, Kubernetes y CI/CD",
    company: "SEIDOR",
    location: "Lima, Perú",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "100% remoto; lunes a viernes, tiempo completo.",
    experience: "4+ años (2+ en AWS)",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Rol 100% remoto para diseñar, implementar y mantener infraestructura y entregas en AWS: pipelines CI/CD, Terraform o CDK, Kubernetes y Docker, con foco en observabilidad y controles de seguridad y calidad en los pipelines.",
    requirements: [
      "4+ años en DevOps o cloud, con al menos 2 años trabajando con AWS.",
      "Servicios AWS: IAM, VPC, ECS/EKS, Lambda, API Gateway, S3 y CloudWatch.",
      "IaC con Terraform, AWS CDK o CloudFormation; CI/CD con GitHub Actions, GitLab CI, Jenkins o AWS CodePipeline.",
      "Docker, Kubernetes, scripting en Bash o Python, Git y administración de ambientes DEV, QA y PROD.",
      "Deseables: SonarQube, entornos regulados o financieros, certificaciones AWS DevOps o CKA, y Go o Node.js."
    ],
    stack: ["AWS", "Terraform", "AWS CDK", "Kubernetes", "Docker", "CI/CD", "GitHub Actions", "GitLab CI", "Jenkins", "Bash", "Python", "CloudWatch"],
    salaryNote: "Sin monto ni mención de compensación en la oferta."
  },
  {
    id: "4504879822",
    title: "MLOps Platform Engineer",
    company: "Yape",
    location: "Lima, Perú",
    category: "MLOps",
    modality: "No especificado",
    modalityDetail: "La descripción no declara modalidad; ubicación Lima, Perú.",
    experience: "3–5 años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Diseña y evoluciona la plataforma de Machine Learning de Yape: librerías y APIs internas, pipelines de features batch, online y streaming, serving de modelos con foco en latencia y disponibilidad, y observabilidad para detectar problemas en producción.",
    requirements: [
      "3 a 5 años desarrollando y manteniendo soluciones de software en producción (ingeniería de software, plataforma, MLOps, backend o similar).",
      "Dominio práctico de Python: diseño de componentes y APIs, modularidad, testing automatizado, debugging y código mantenible.",
      "Experiencia en infraestructura cloud y sistemas productivos, y en el ciclo de vida de ML: entrenamiento, inferencia, despliegue y monitoreo.",
      "Automatización y prácticas DevOps: Git, CI/CD, revisiones de código y desarrollo asistido por herramientas y agentes de IA.",
      "Bonus: Databricks, Apache Spark, Delta Lake, Unity Catalog, MLflow, Azure, Docker, Kubernetes, IaC, FastAPI, Redis, Kafka, Flink, Prometheus, Grafana, OpenTelemetry, Datadog, LLMs, MCP o RAG."
    ],
    stack: ["Python", "Git", "CI/CD", "Databricks", "Apache Spark", "MLflow", "Docker", "Kubernetes", "Azure", "FastAPI"],
    salaryNote: "Sin monto ni mención de compensación en la oferta."
  },
  {
    id: "4504324101",
    title: "Senior SRE – Observabilidad Azure",
    company: "Coforge",
    location: "Lima Metropolitana",
    category: "SRE",
    modality: "Remoto",
    modalityDetail: "Remoto, para residentes legales en Perú, Colombia, Bolivia o Costa Rica.",
    experience: "5+ años (1+ en DBT, Databricks y SQL)",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "SRE senior centrado en observabilidad y preparación para producción de aplicaciones en Azure: diseña monitoreo, dashboards y APM, instrumenta trazas y logs, define SLI/SLO y participa en revisiones de readiness junto a desarrollo.",
    requirements: [
      "5+ años en SRE, operaciones cloud o roles relacionados; mínimo 1 año obligatorio con DBT, Databricks y SQL.",
      "Experiencia operando aplicaciones en Azure IaaS y aplicando observabilidad, monitoreo y confiabilidad.",
      "APM con Application Insights, New Relic o similar; Azure Monitor y Log Analytics (KQL); trazas distribuidas y logging estructurado.",
      "Definir SLI, SLO y alertas basadas en latencia, errores, tráfico y saturación; análisis de incidentes y causa raíz.",
      "CI/CD con Azure DevOps y GitHub Actions; scripting deseable en PowerShell o Bash; inglés escrito y oral sólido."
    ],
    stack: ["Azure", "Azure Monitor", "Application Insights", "New Relic", "Databricks", "DBT", "SQL", "Azure DevOps", "GitHub Actions", "Log Analytics (KQL)", "PowerShell", "Bash"],
    salaryNote: "Sin monto ni mención de compensación en la oferta.",
    groupNote: "Coforge tiene dos avisos para el mismo puesto y equipo (#21013-18-1). Se conserva 4504324101 como ficha principal; la variante 4504308781 queda enlazada aquí.",
    alternates: [{ id: "4504308781", note: "Misma descripción; su cuerpo indica «Posted on: 28-09-2026»." }]
  },
  {
    id: "4504366983",
    title: "MLOps Engineer – Despliegue de modelos de IA",
    company: "Sapindex",
    location: "Lima, Perú",
    category: "MLOps",
    modality: "Remoto",
    modalityDetail: "100% remoto para LATAM y Europa; proyecto con duración estimada de 6 meses.",
    experience: "2–3 años",
    contract: "Tiempo completo",
    contractDetail: "Duración estimada: 6 meses; tipo de contratación: según oportunidad.",
    summary: "Perfil MLOps para proyectos de IA en producción con clientes de Europa y América: integración y despliegue continuo de modelos, registro y versionado de experimentos, monitoreo de degradación, infraestructura de entrenamiento e inferencia con GPU, seguridad y control de costes.",
    requirements: [
      "2 a 3 años en DevOps, ingeniería de plataforma o Machine Learning.",
      "Docker, Kubernetes e infraestructura como código; una nube pública a fondo y sus servicios de ML.",
      "Montar CI/CD de modelos, gestionar registro y versiones, y detectar degradación en producción.",
      "Administrar infraestructura de entrenamiento e inferencia, incluidas GPU, con seguridad y control de costes.",
      "Deseables: LLMOps (despliegue, trazas y costes de aplicaciones con LLM), MLflow, Kubeflow, Terraform, GitLab CI, GitHub Actions, Prometheus, Grafana, SageMaker, Vertex AI y Azure ML."
    ],
    stack: ["Docker", "Kubernetes", "Terraform", "MLflow", "Kubeflow", "GitLab CI", "GitHub Actions", "Prometheus", "Grafana", "SageMaker", "Vertex AI", "Azure ML"],
    salaryNote: "Sin monto ni mención de compensación en la oferta."
  },
  {
    id: "4502570713",
    title: "Ingeniero DevOps – Remoto",
    company: "Indra Group",
    location: "San Isidro, Lima",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "Remoto con presencialidad de 1 a 2 veces al mes en la sede del cliente en San Borja.",
    experience: "3+ años",
    contract: "Tiempo completo",
    contractDetail: "Beneficios: EPS al 100 % en plan base, acceso total a Udemy, línea de carrera y kit ergonómico.",
    summary: "Consultoría DevOps para un cliente del sector de energía eléctrica: despliega componentes, automatiza pipelines de entrega y gestiona infraestructura cloud. Exige certificación Microsoft AZ-400 y al menos 3 años en DevOps o MLOps.",
    requirements: [
      "Profesional o egresado de Ingeniería de Sistemas, Informática, Software o afines.",
      "Certificación Microsoft Certified: DevOps Engineer Expert (AZ-400) obligatoria.",
      "Mínimo 3 años de experiencia en DevOps o MLOps.",
      "Despliegue de componentes, automatización de pipelines de entrega y gestión de infraestructura cloud.",
      "Disponibilidad para asistir presencialmente 1 o 2 veces al mes a la sede del cliente en San Borja."
    ],
    stack: ["AZ-400", "CI/CD", "MLOps", "Cloud"],
    salaryNote: "Sin monto. Menciona beneficios como EPS al 100 %, Udemy, línea de carrera y kit ergonómico."
  },
  {
    id: "4503795919",
    title: "Arquitecto DevOps",
    company: "METRICA Perú",
    location: "Lima, Perú",
    category: "DevOps",
    modality: "No especificado",
    modalityDetail: "La descripción no declara modalidad; ubicación Lima, Perú.",
    experience: "No especificado",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Diseña e implementa pipelines CI/CD para aplicaciones y microservicios, automatiza infraestructura con Terraform, gestiona repositorios y flujos en GitHub y mantiene pipelines en Jenkins. El perfil debe cubrir DevSecOps, DBOps y MLOps dentro del S-SDLC.",
    requirements: [
      "Diseñar, implementar y optimizar pipelines de integración y despliegue continuo para aplicaciones y microservicios.",
      "Automatizar infraestructura y despliegues con Terraform e infraestructura como código.",
      "Gestionar repositorios y flujos de trabajo en GitHub; implementar y mantener pipelines en Jenkins.",
      "Desarrollar scripts avanzados en PowerShell y/o Python para automatizar tareas operativas.",
      "Requisitos clave: S-SDLC, ingeniería de datos y data science, con implementación de DevSecOps, DBOps y MLOps."
    ],
    stack: ["Terraform", "IaC", "GitHub", "Jenkins", "PowerShell", "Python", "CI/CD"],
    salaryNote: "Sin monto. Menciona participación en utilidades y capacitación continua."
  },
  {
    id: "4502073191",
    title: "Ingeniero AIOps y Automatización",
    company: "Keppri",
    location: "Lima, Perú",
    category: "AIOps",
    modality: "Remoto",
    modalityDetail: "Remoto (indicado en el título); cliente del sector financiero.",
    experience: "4+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Aplica automatización e inteligencia artificial a la operación de plataformas y aplicaciones de un cliente del sector financiero: automatiza tareas operativas y respuestas a incidentes, correlaciona eventos, detecta anomalías y opera runbooks automatizados.",
    requirements: [
      "Más de 4 años en operación de plataformas, observabilidad o SRE, con experiencia en el sector financiero o banca.",
      "Scripting y automatización con Python, Bash o PowerShell.",
      "Herramientas de monitoreo como Dynatrace, Datadog, Grafana, Splunk o similares.",
      "Conocimiento de CI/CD e infraestructura como código; medir indicadores de disponibilidad y tiempo de recuperación.",
      "Deseables: ServiceNow, modelos de IA para operaciones y certificaciones de nube."
    ],
    stack: ["Python", "Bash", "PowerShell", "Dynatrace", "Datadog", "Grafana", "Splunk", "Terraform", "ServiceNow", "AIOps", "CI/CD", "IaC"],
    salaryNote: "Sin monto ni mención de compensación en la oferta."
  },
  {
    id: "4501632117",
    title: "Ingeniero DevOps Senior",
    company: "Indra Group",
    location: "San Isidro, Lima",
    category: "DevOps",
    modality: "Híbrido",
    modalityDetail: "Híbrido: 2 días por semana en oficina en San Isidro; lunes a viernes de 9:00 a 18:00.",
    experience: "5+ años",
    contract: "Tiempo completo",
    contractDetail: "Planilla desde el primer día; EPS 100 % para el colaborador, acceso gratuito a Udemy, asesorías de psicología y nutrición, seguro de vida Ley y convenios corporativos.",
    summary: "Rol senior para aprovisionar y mantener infraestructura cloud y on-premise, implementar CI/CD con GitHub Actions, gestionar IaC con Terraform y apoyar incidentes. También implica capacitar a equipos ágiles en prácticas y métricas DevSecOps.",
    requirements: [
      "5+ años de experiencia en la especialidad.",
      "Scripting, Linux, contenedores, Kubernetes, Terraform, servidores web y proxy inverso, e infraestructura como código.",
      "CI/CD, preferiblemente con GitHub Actions; monitoreo de aplicaciones e infraestructura; Azure.",
      "Seguridad: SAST, SCA y DAST, OWASP en el SDLC, autenticación y autorización, criptografía, redes y protocolos.",
      "Scrum y capacidad para capacitar equipos; disponibilidad para el esquema híbrido en San Isidro."
    ],
    stack: ["Azure", "Linux", "Kubernetes", "Terraform", "IaC", "CI/CD", "GitHub Actions", "SAST", "SCA", "DAST", "OWASP"],
    salaryNote: "Sin monto. Menciona planilla, EPS 100 %, Udemy y beneficios corporativos."
  },
  {
    id: "4497252922",
    title: "DevSecOps Engineer",
    company: "Inetum",
    location: "Lima, Perú",
    category: "DevSecOps",
    modality: "No especificado",
    modalityDetail: "La descripción no declara modalidad; ubicación Lima, Perú.",
    experience: "3+ años",
    contract: "Tiempo completo",
    contractDetail: "Remuneración en planilla con condiciones de ley, plataforma de descuentos y capacitación constante.",
    summary: "Rol DevSecOps con foco en APIOps y seguridad de la cadena de entrega: construcción de pipelines y plantillas CI/CD con GitHub Actions, automatización y despliegue de APIs, IaC con Terraform y controles con GitHub Advanced Security, SonarQube y Kiuwan sobre Azure y AKS.",
    requirements: [
      "Profesional de Ingeniería de Sistemas, Informática o afín; mínimo 3 años en DevOps, cloud o similares.",
      "Experiencia en DevSecOps y APIOps, especialmente en automatización y despliegue de APIs.",
      "Pipelines CI/CD y plantillas con GitHub Actions.",
      "Terraform, Docker, AKS, Azure y herramientas de seguridad como GitHub Advanced Security, SonarQube y Kiuwan."
    ],
    stack: ["Azure", "AKS", "Terraform", "Docker", "GitHub Actions", "CI/CD", "GitHub Advanced Security", "SonarQube", "Kiuwan", "APIOps"],
    salaryNote: "Sin monto. Menciona remuneración en planilla y beneficios corporativos.",
    caveat: "El párrafo de «Misión» del aviso habla de liderar pruebas ISTQB y testing ágil, en desacuerdo con los requisitos DevOps y APIOps del mismo texto. Se conserva el aviso por sus requisitos y su enlace."
  },
  {
    id: "4503208758",
    title: "Site Reliability Engineer – Remoto",
    company: "INDI Staffing Services",
    location: "Lima, Perú",
    category: "SRE",
    modality: "Remoto",
    modalityDetail: "Remoto (indicado en el título); la oferta destaca flexibilidad para elegir dónde y cómo trabajar.",
    experience: "5+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Construye y mantiene clústeres OpenShift y Kubernetes confiables, escalables y seguros, tanto on-premise como en AWS. El puesto prioriza automatización y confiabilidad: herramientas operativas, métricas de salud y rendimiento, respuesta a incidentes y mejora continua.",
    requirements: [
      "5+ años como Site Reliability Engineer y experiencia profunda en administración Linux.",
      "Automatización con Python, Bash, Salt o equivalente.",
      "Instalar, gestionar, mantener y resolver problemas en clústeres OpenShift y Kubernetes.",
      "Operar infraestructura y servicios on-premise y en AWS; monitorear, responder y resolver incidentes.",
      "Implementar métricas de rendimiento y salud del servicio; inglés avanzado."
    ],
    stack: ["OpenShift", "Kubernetes", "AWS", "Linux", "Python", "Bash", "Salt"],
    salaryNote: "Sin monto. Menciona «tailored compensation» (compensación a medida), sin cifras."
  },
  {
    id: "4407571904",
    title: "Agentic AWS DevOps Engineer – Remoto LATAM",
    company: "FullStack",
    location: "Cusco, Perú",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "100% remoto con foco en LATAM; exige autorización de trabajo vigente en el país de la publicación y no ofrece patrocinio de visa.",
    experience: "5+ años (+1–3 con IA agéntica)",
    contract: "Tiempo completo",
    contractDetail: "Jornada completa de 40 horas semanales; autorización de trabajo requerida en el país de la publicación; sin patrocinio de visa.",
    summary: "Rol de DevOps en AWS con enfoque en IA agéntica: integración con clientes de EE. UU. en modalidad de proyecto, automatización de CI/CD, IaC con Terraform o CloudFormation, contenedores y observabilidad.",
    requirements: [
      "5+ años en ingeniería DevOps y 1 a 3 años con flujos de ingeniería asistidos por IA y herramientas agénticas (Cursor, Claude Code, Copilot).",
      "Inglés avanzado y título universitario de cuatro años; autorización de trabajo vigente en el país de la publicación, sin patrocinio de visa.",
      "AWS (EC2, S3, Lambda, RDS, EKS y otros), CI/CD para aplicaciones cloud-native e IaC con Terraform, CloudFormation o similar.",
      "Docker, Kubernetes, observabilidad con CloudWatch, Prometheus o Grafana, scripting en Python o Bash y optimización de costes y rendimiento.",
      "Seguridad y cumplimiento en la nube, trabajo en equipos Agile/Scrum y experiencia en sistemas grandes y complejos."
    ],
    stack: ["AWS", "EKS", "Kubernetes", "Docker", "Terraform", "CloudFormation", "CI/CD", "Python", "Bash", "CloudWatch", "Prometheus", "Grafana", "Cursor", "Claude Code", "Copilot"],
    salaryNote: "Sin monto. Menciona «competitive pay».",
    groupNote: "FullStack publicó el mismo rol y la misma descripción tres veces (Cusco, Lima e Iquitos). Se muestra una sola ficha y se conserva Cusco como enlace principal.",
    alternates: [
      { id: "4407571911", location: "Lima, Perú", note: "Misma oferta y descripción; publicación para Lima." },
      { id: "4407577916", location: "Iquitos, Perú", note: "Misma oferta y descripción; publicación para Iquitos." }
    ]
  }
];

// ---------- Corte «Extranjero · remoto LATAM» ----------
// Avisos fuera de Perú (o publicados para toda Latinoamérica) cuyo texto indica que se puede trabajar
// en remoto desde Latinoamérica. Criterio: el aviso lo dice de forma expresa («LatAm», «Latin America»,
// «100% remote from anywhere») y no limita la postulación a residentes de un solo país distinto de Perú.
// Se descartaron los avisos remotos solo para residentes de un país (p. ej. «Remote in Brazil»).

const LATAM_JOBS = [
  {
    id: "4504497452",
    scope: "latam",
    title: "Site Reliability Engineer (AWS y EKS) – Remoto",
    company: "BairesDev",
    location: "Remoto · publicado para México",
    category: "SRE",
    modality: "Remoto",
    modalityDetail: "100% remoto, «from anywhere».",
    experience: "4+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Mantiene servicios cloud rápidos y estables: define objetivos de nivel de servicio, opera cargas en Amazon EKS, construye observabilidad, lidera la respuesta a incidentes con postmortems sin culpas y automatiza el trabajo repetitivo con scripting e IaC.",
    requirements: [
      "4+ años de experiencia en SRE o DevOps.",
      "Diseñar y operar infraestructura en AWS, con cargas en producción sobre Amazon EKS.",
      "Definir SLOs, planificar capacidad y mejorar el rendimiento junto a los equipos de ingeniería.",
      "Linux, redes, herramientas de monitoreo e infraestructura como código.",
      "Inglés avanzado."
    ],
    stack: ["AWS", "EKS", "Kubernetes", "Linux", "IaC", "SLO/SLI"],
    salaryNote: "Sin monto. El aviso ofrece «excellent compensation» en USD o en moneda local, sin cifras.",
    latam: {
      level: "anywhere",
      evidence: "«100% remote work (from anywhere)». Compensación en USD o en moneda local a elección.",
      caveat: ""
    },
    groupNote: "BairesDev publicó este puesto dos veces (una con la referencia REF#311192). Se muestra una sola ficha y la otra queda enlazada.",
    alternates: [
      { id: "4505495404", location: "Remoto · publicado para México", note: "Mismo puesto, con referencia REF#311192." }
    ]
  },
  {
    id: "4505498249",
    scope: "latam",
    title: "DevOps Engineer Senior – Remoto",
    company: "BairesDev",
    location: "Remoto · publicado para Chile",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "100% remoto, «from anywhere».",
    experience: "4+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Lidera iniciativas de automatización de infraestructura y entrega continua: diseña pipelines CI/CD, define buenas prácticas, evalúa herramientas nuevas y guía a perfiles junior y semisenior en un entorno ágil.",
    requirements: [
      "4+ años de experiencia en DevOps, ingeniería de infraestructura o SRE.",
      "Dominio de una nube pública (AWS, Azure o GCP).",
      "Infraestructura como código con Terraform, Ansible o CloudFormation.",
      "Diseñar y mantener pipelines CI/CD, contenedores, orquestación y monitoreo.",
      "Inglés avanzado."
    ],
    stack: ["AWS", "Azure", "Google Cloud", "Terraform", "Ansible", "CloudFormation", "CI/CD", "Docker", "Kubernetes"],
    salaryNote: "Sin monto. El aviso ofrece «excellent compensation» en USD o en moneda local, sin cifras.",
    latam: {
      level: "anywhere",
      evidence: "«100% remote work (from anywhere)». Compensación en USD o en moneda local a elección.",
      caveat: "LinkedIn lo muestra con ubicación Chile; el texto no limita la postulación a residentes chilenos."
    }
  },
  {
    id: "4479205968",
    scope: "latam",
    title: "Platform Engineer (GCP) – Remoto",
    company: "BairesDev",
    location: "Remoto · Latinoamérica",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "100% remoto, «from anywhere».",
    experience: "5+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Construye la base de plataforma de una práctica de modernización de mainframes con IA: infraestructura en GCP, canalizaciones de datos en BigQuery y apoyo a la confiabilidad de sistemas regenerados en Java, Go o .NET.",
    requirements: [
      "5+ años en ingeniería de plataforma con GCP.",
      "Experiencia apoyando modernización de aplicaciones o re-arquitectura de sistemas heredados.",
      "Arquitectura de datos en GCP, con BigQuery y pipelines de datos.",
      "Experiencia en entornos de consultoría o servicios por proyecto.",
      "Inglés avanzado."
    ],
    stack: ["Google Cloud", "BigQuery", "Go"],
    salaryNote: "Sin monto. El aviso ofrece «excellent compensation» en USD o en moneda local, sin cifras.",
    latam: {
      level: "explicit",
      evidence: "Publicado con ubicación «Latin America» y «100% remote work (from anywhere)».",
      caveat: ""
    }
  },
  {
    id: "4504478941",
    scope: "latam",
    title: "Senior Platform Engineer – Remoto",
    company: "BairesDev",
    location: "Remoto · Latinoamérica",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "100% remoto, «from anywhere».",
    experience: "5+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Desarrolla y optimiza sistemas de plataforma para automatizar infraestructura a gran escala: IaC, clústeres Kubernetes, pipelines CI/CD y herramientas que mejoran la productividad de los equipos de desarrollo.",
    requirements: [
      "5+ años en desarrollo de software con foco en ingeniería de plataforma.",
      "Infraestructura como código y automatización de infraestructura.",
      "Kubernetes: orquestación y gestión de contenedores.",
      "Diseño de pipelines CI/CD y herramientas para desarrolladores.",
      "Inglés avanzado."
    ],
    stack: ["Kubernetes", "IaC", "CI/CD"],
    salaryNote: "Sin monto. El aviso ofrece «excellent compensation» en USD o en moneda local, sin cifras.",
    latam: {
      level: "explicit",
      evidence: "Publicado con ubicación «Latin America» y «100% remote work (from anywhere)».",
      caveat: ""
    }
  },
  {
    id: "4491711398",
    scope: "latam",
    title: "DevOps (equipo I+D) – Trabajo remoto",
    company: "BairesDev",
    location: "Remoto · publicado para Paraguay",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "100% remoto: «trabaja desde tu casa o donde quieras».",
    experience: "4+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Se suma al equipo de Investigación y Desarrollo de BairesDev para migrar la infraestructura a IaC, completar el modelo CI/CD, montar monitoreo y alertas, apoyar integraciones con terceros y sostener el cumplimiento de seguridad de la información.",
    requirements: [
      "4+ años de experiencia como DevOps.",
      "Experiencia con bases de datos SQL y NoSQL, microservicios y nube.",
      "Pruebas automatizadas, procesos CI/CD y control de versiones.",
      "Conocimiento de infraestructura de TI y de diseño de patrones.",
      "Inglés avanzado."
    ],
    stack: ["IaC", "CI/CD", "Git", "SQL"],
    salaryNote: "Sin monto. El aviso ofrece compensación en USD o en moneda local «muy por encima de la media», sin cifras.",
    latam: {
      level: "anywhere",
      evidence: "«Trabajo 100% remoto: trabaja desde tu casa o donde quieras». Compensación en USD o moneda local.",
      caveat: "LinkedIn lo muestra con ubicación Paraguay; el texto no limita la postulación a residentes de ese país."
    }
  },
  {
    id: "4407591740",
    scope: "latam",
    title: "Agentic AWS DevOps Engineer – Remoto, Latinoamérica",
    company: "FullStack",
    location: "Remoto · Latinoamérica (publicado para Ecuador)",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "100% remoto; trabajo por proyecto con clientes de EE. UU.",
    experience: "5+ años",
    contract: "Tiempo completo",
    contractDetail: "Por proyecto, 40 horas semanales.",
    summary: "Se integra al equipo de un cliente estadounidense para construir y mantener pipelines CI/CD, infraestructura como código y observabilidad en AWS, usando herramientas de IA agéntica (Cursor, Claude Code, Copilot) para acelerar la entrega.",
    requirements: [
      "5+ años de experiencia como DevOps y 1 a 3 años con flujos de ingeniería asistidos por IA.",
      "Servicios AWS (EC2, S3, Lambda, RDS, EKS) y pipelines CI/CD para aplicaciones cloud-native.",
      "Infraestructura como código con Terraform o CloudFormation; Docker y Kubernetes.",
      "Monitoreo y observabilidad con CloudWatch, Prometheus y Grafana.",
      "Inglés avanzado, título universitario de cuatro años y autorización para trabajar en el país del aviso."
    ],
    stack: ["AWS", "EKS", "Kubernetes", "Docker", "Terraform", "CloudFormation", "CI/CD", "Python", "Bash", "CloudWatch", "Prometheus", "Grafana", "Cursor", "Claude Code", "Copilot"],
    salaryNote: "Sin monto. Menciona «competitive pay».",
    latam: {
      level: "explicit",
      evidence: "El título dice «Remote - Latin America» y el aviso es de una red de talento para clientes de EE. UU.",
      caveat: "Exige estar autorizado para trabajar en el país del aviso y no patrocina visas. Hay una publicación para Perú (Trujillo) entre las enlazadas."
    },
    groupNote: "FullStack publicó el mismo rol en Ecuador, Perú (Trujillo) y dos ciudades de Brasil. Se muestra una sola ficha con Ecuador como enlace principal.",
    alternates: [
      { id: "4407574884", location: "Trujillo, Perú", note: "Misma oferta; publicación para Perú." },
      { id: "4407582801", location: "Manaos, Brasil", note: "Misma oferta; publicación para Brasil." },
      { id: "4407579805", location: "Río de Janeiro, Brasil", note: "Misma oferta; publicación para Brasil." }
    ]
  },
  {
    id: "4503733514",
    scope: "latam",
    title: "Principal Infrastructure Engineer – Latinoamérica",
    company: "Sezzle LA",
    location: "Remoto · Latinoamérica",
    category: "SRE",
    modality: "Remoto",
    modalityDetail: "Remoto en Latinoamérica; hay avisos hermanos por país.",
    experience: "12+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Diseña, opera y escala la plataforma de pagos de Sezzle sobre AWS, Kubernetes y Aurora RDS: elimina cuellos de botella de capacidad, define SLOs y presupuestos de error, hace guardia en incidentes graves y construye herramientas de SRE asistidas por IA.",
    requirements: [
      "12+ años en infraestructura, plataforma, SRE o desarrollo, con experiencia operando producción a escala.",
      "AWS en profundidad: cómputo, IAM, multicuenta y redes (VPC, conectividad privada).",
      "Kubernetes en producción (EKS preferido) y bases de datos relacionales a escala (Aurora RDS con MySQL o Postgres).",
      "Código y automatización con Go o Python, e IaC con Terraform o equivalente.",
      "Guardia (on-call), respuesta a incidentes y pruebas de recuperación ante desastres. Título en Ciencias de la Computación."
    ],
    stack: ["AWS", "Kubernetes", "EKS", "Aurora RDS", "MySQL", "PostgreSQL", "Go", "Python", "Terraform", "GitLab CI", "Prometheus", "Grafana", "Loki", "Tempo", "SLO/SLI", "Linux"],
    salaryPublished: true,
    salaryOverride: "US$ 12.500 – 20.800 al mes",
    salaryNote: "El campo de sueldo de LinkedIn vino vacío, pero la descripción publica un rango bruto de 12.500 a 20.800 USD al mes según ubicación y experiencia.",
    latam: {
      level: "explicit",
      evidence: "Título «Principal Infrastructure Engineer Latin America», ubicación «Latin America».",
      caveat: "El aviso no enumera países elegibles; la misma oferta aparece también por país (Argentina, Colombia, Brasil)."
    },
    groupNote: "Sezzle LA publicó la misma descripción para toda Latinoamérica y para Argentina, Colombia y Brasil. Se muestra una sola ficha con el aviso regional como enlace principal.",
    alternates: [
      { id: "4502059820", location: "Argentina", note: "Misma oferta; publicación para Argentina." },
      { id: "4502057876", location: "Bogotá, Colombia", note: "Misma oferta; publicación para Colombia." },
      { id: "4502067545", location: "Brasil", note: "Misma oferta; publicación para Brasil." }
    ]
  },
  {
    id: "4503054924",
    scope: "latam",
    title: "Site Reliability Engineer – LatAm",
    company: "Sporty Group",
    location: "Remoto · LatAm (publicado para Brasil)",
    category: "SRE",
    modality: "Remoto",
    modalityDetail: "Empresa «remote first»; horario base 10:00 a 15:00 en tu zona horaria.",
    experience: "4+ años",
    contract: "Tiempo completo",
    contractDetail: "LinkedIn lo clasifica como «Internship», pero el texto pide 4+ años y guardia entre semana.",
    summary: "Mejora la estabilidad y eficiencia de la plataforma Kubernetes con GitOps, mantiene la observabilidad (métricas, logs, trazas y RUM), asume la guardia entre semana, define SLIs y SLOs y prepara el despliegue a nuevos países.",
    requirements: [
      "4+ años en DevOps, SRE o ingeniería de plataforma; debe residir en Latinoamérica.",
      "AWS y Kubernetes (EKS), con GitOps (Argo CD, Helm) e IaC con Terraform.",
      "Scripting con Bash, Python o Go.",
      "Observabilidad con Prometheus, Loki, Tempo, OpenTelemetry y Grafana; definición de SLIs y SLOs.",
      "Guardia, respuesta a incidentes y postmortems; redes TCP/IP y HTTP; inglés fluido."
    ],
    stack: ["AWS", "EKS", "Kubernetes", "Argo CD", "Helm", "Terraform", "Python", "Bash", "Go", "Prometheus", "Grafana", "Loki", "Tempo", "OpenTelemetry", "SLO/SLI", "Cilium"],
    salaryNote: "Sin monto. Menciona «a competitive salary» más bonos trimestrales por desempeño.",
    latam: {
      level: "explicit",
      evidence: "«Must be based in LatAm with strong English communication skills». El título incluye «LatAm».",
      caveat: "LinkedIn lo muestra con ubicación Brasil; el texto pide residir en Latinoamérica, sin nombrar países."
    }
  }
];

const LATAM_REVIEW = {
  // Avisos con texto completo leído para decidir elegibilidad (ver tools/make-latam-source.cjs).
  excludedReasons: [
    "Remoto solo para residentes de un país (KnowBe4 y Intelex en Brasil, SII Group en Chile, Kake por país, FullStack Colombia).",
    "Remoto condicionado a «jurisdicciones aprobadas» sin listarlas (Chainlink Labs) o a vivir en ciudades concretas (Félix).",
    "Avisos con ubicación latinoamericana sin una mención clara de la modalidad remota (Veritas Automata) o sin enumerar países elegibles (Devlane, Softtek).",
    "Modalidad presencial o híbrida, o puesto que no es de SRE, DevOps o plataforma.",
    "Coforge Brasil: el mismo puesto ya está en la ficha de Coforge del corte Perú."
  ]
};

const { LATAM_JOBS_EXTRA, LATAM_ALTERNATES_FOR_EXISTING } = require('./dataset-latam-extra.js');
for (const job of LATAM_JOBS) {
  if (LATAM_ALTERNATES_FOR_EXISTING[job.id]) job.alternates = (job.alternates || []).concat(LATAM_ALTERNATES_FOR_EXISTING[job.id]);
}

module.exports = { QUERIES, TAG_GROUPS, JOBS, LATAM_JOBS: LATAM_JOBS.concat(LATAM_JOBS_EXTRA), LATAM_REVIEW };


