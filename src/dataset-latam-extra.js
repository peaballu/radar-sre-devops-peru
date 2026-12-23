// Radar de guardia · segunda tanda del corte «Extranjero · remoto LATAM» (ventana de 30 días).
// Mismo criterio que en dataset.js: el texto del aviso admite trabajo remoto desde Latinoamérica.

const BAIRES_SALARY = "Sin monto. El aviso ofrece «excellent compensation» en USD o en moneda local, sin cifras.";
const BAIRES_EVIDENCE = "«100% remote work (from anywhere)». Compensación en USD o en moneda local a elección.";
const bairesCaveat = (country) => "LinkedIn lo muestra con ubicación " + country + "; el texto no limita la postulación a residentes de ese país.";
const FULLSTACK_CAVEAT = "Exige estar autorizado para trabajar en el país del aviso y no patrocina visas.";

const baires = (o) => ({
  scope: "latam",
  company: "BairesDev",
  modality: "Remoto",
  modalityDetail: "100% remoto, «from anywhere».",
  contract: "Tiempo completo",
  contractDetail: "",
  salaryNote: BAIRES_SALARY,
  ...o,
  latam: { level: "anywhere", evidence: BAIRES_EVIDENCE, caveat: o.country ? bairesCaveat(o.country) : "" }
});

const LATAM_JOBS_EXTRA = [
  {
    id: "4501287595",
    scope: "latam",
    title: "DevOps Engineer – Remoto, Latinoamérica",
    company: "Improving South America",
    location: "Remoto · Latinoamérica",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "100% remoto.",
    experience: "4+ años",
    contract: "Tiempo completo",
    contractDetail: "Contrato a largo plazo.",
    summary: "Diseña, implementa y mejora la infraestructura, la automatización y los procesos que permiten entregar software de forma segura, escalable y confiable. Trabaja de forma independiente y aporta a la arquitectura.",
    requirements: [
      "4+ años en DevOps, ingeniería de software o cloud.",
      "Pipelines CI/CD con plantillas reutilizables, despliegues y controles automatizados de calidad y seguridad.",
      "Infraestructura como código: módulos reutilizables y estándares de confiabilidad, seguridad y costo.",
      "Observabilidad (monitoreo, logs, alertas) y análisis de causa raíz; Git, SDLC, scripting y automatización.",
      "Inglés intermedio-avanzado. Deseable: redes, IAM y gestión de secretos."
    ],
    stack: ["CI/CD", "IaC", "Git", "IAM"],
    salaryNote: "Sin monto. El aviso ofrece dos bonos y dos revisiones salariales al año, sin cifras.",
    latam: {
      level: "explicit",
      evidence: "Publicado con ubicación «Latin America» y condición «100% Remoto».",
      caveat: "Publicado el 14 dic; queda fuera de la ventana de 7 días, pero dentro de la de 30."
    }
  },
  {
    id: "4504530821",
    scope: "latam",
    title: "DevOps Engineer – Remoto, Latinoamérica",
    company: "Bluelight",
    location: "Remoto · Latinoamérica (publicado para Brasil)",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "Trabajo remoto, con horario flexible.",
    experience: "No indicada",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Integra aplicaciones nuevas y heredadas para clientes tecnológicos de alto crecimiento: construye y mantiene herramientas de despliegue, monitoreo y seguridad, resuelve incidentes en desarrollo, pruebas y producción y estructura la gestión de configuración.",
    requirements: [
      "Experiencia en ingeniería cloud con AWS, GCP o Azure, incluido balanceo de carga.",
      "Infraestructura como código con Terraform, Pulumi o CloudFormation.",
      "Diseño y mantenimiento de procesos CI/CD con CircleCI, GitLab o Jenkins.",
      "Kubernetes en profundidad y gestión de configuración con Helm, Ansible, Chef o Puppet.",
      "Pruebas, revisión de código y buena comunicación."
    ],
    stack: ["AWS", "Azure", "Google Cloud", "Terraform", "Pulumi", "CloudFormation", "CI/CD", "GitLab CI", "Jenkins", "Kubernetes", "Helm", "Ansible", "Chef", "Puppet"],
    salaryNote: "Sin monto. Menciona «competitive salary» y aumentos por desempeño.",
    latam: {
      level: "explicit",
      evidence: "El título dice «DevOps Engineer - Latin America, Remote» y la empresa opera en EE. UU. y Centro y Sudamérica.",
      caveat: "LinkedIn lo muestra con ubicación Brasil; el texto no limita la postulación a residentes de ese país."
    },
    groupNote: "Bluelight publicó el mismo puesto en Brasil, Nicaragua y con dos títulos casi iguales. Se muestra una sola ficha.",
    alternates: [
      { id: "4504530815", location: "Manaos, Brasil", note: "Misma oferta; publicación para Brasil." },
      { id: "4504536506", location: "Manaos, Brasil", note: "Mismo puesto con el título «Remote, Latin America»." },
      { id: "4504542283", location: "León, Nicaragua", note: "Misma oferta; publicación para Nicaragua." }
    ]
  },
  {
    id: "4358371813",
    scope: "latam",
    title: "Weekend Site Reliability Engineer – LatAm",
    company: "Sporty Group",
    location: "Remoto · Latinoamérica",
    category: "SRE",
    modality: "Remoto",
    modalityDetail: "Empresa «remote first»; cubre sábado, domingo y lunes.",
    experience: "3+ años",
    contract: "Tiempo completo",
    contractDetail: "LinkedIn lo clasifica como «Internship», pero el texto pide 3+ años y guardia de fin de semana.",
    summary: "Cubre sábado, domingo y lunes como SRE del equipo de plataforma: guardia de fin de semana, estabilidad de Kubernetes con GitOps, observabilidad, SLIs y SLOs, y preparación del despliegue a nuevos países.",
    requirements: [
      "3+ años en DevOps o ingeniería de plataforma; debe residir en Europa, Asia o Latinoamérica.",
      "AWS y Kubernetes (EKS), con GitOps y herramientas como Argo CD.",
      "Guardia de fin de semana, respuesta a incidentes, análisis de causa raíz y postmortems.",
      "Definir y mantener SLIs y SLOs; alertas que eviten el ruido y la fatiga.",
      "Inglés con buena comunicación."
    ],
    stack: ["AWS", "EKS", "Kubernetes", "Argo CD", "Grafana", "SLO/SLI"],
    salaryNote: "Sin monto. Menciona «a competitive salary» más bonos trimestrales por desempeño.",
    latam: {
      level: "explicit",
      evidence: "Ubicación «Latin America» y requisito «Must be based in Europe or Asia or LatAM».",
      caveat: "Acepta residentes de Europa, Asia o Latinoamérica. Publicado el 10 dic, fuera de la ventana de 7 días."
    }
  },
  {
    id: "4468305330",
    scope: "latam",
    title: "DevOps Engineer (AWS) – Remoto, Latinoamérica",
    company: "FullStack",
    location: "Remoto · Latinoamérica (publicado para Perú)",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "100% remoto; trabajo por proyecto con clientes de EE. UU.",
    experience: "4+ años",
    contract: "Tiempo completo",
    contractDetail: "Por proyecto.",
    summary: "Se integra al equipo de un cliente estadounidense para administrar infraestructura Linux y bases de datos, automatizar con infraestructura como código, y mantener pipelines CI/CD en GitLab, con monitoreo en Splunk o Dynatrace.",
    requirements: [
      "4+ años de experiencia en DevOps o ingeniería de sistemas.",
      "Linux: scripting, mantenimiento de servidores, parches, seguridad e integración con Active Directory.",
      "Configuración y soporte de bases de datos (MSSQL, PostgreSQL, MySQL); Python o Bash; Java con Maven y Gradle.",
      "IaC con Terraform, Ansible, CloudFormation, Puppet o Chef; Docker, Artifactory y GitLab Pipelines.",
      "Inglés avanzado, título universitario y autorización para trabajar en el país del aviso."
    ],
    stack: ["AWS", "Linux", "Python", "Bash", "Java", "Terraform", "Ansible", "CloudFormation", "Puppet", "Chef", "Docker", "Artifactory", "GitLab CI", "Splunk", "Dynatrace", "Git", "MySQL", "PostgreSQL", "SQL Server", "Cursor", "Claude Code", "Copilot"],
    salaryNote: "Sin monto. Menciona «competitive pay».",
    latam: {
      level: "explicit",
      evidence: "El título dice «Remote - Latin America» y el aviso es de una red de talento para clientes de EE. UU.",
      caveat: FULLSTACK_CAVEAT + " Esta ficha usa el aviso para Perú como principal."
    },
    groupNote: "FullStack publicó el mismo rol en Perú (Iquitos, Chimbote, Ica), Ecuador, Bolivia y Brasil. Se muestra una sola ficha con Iquitos como enlace principal.",
    alternates: [
      { id: "4468321009", location: "Chimbote, Perú", note: "Misma oferta; publicación para Perú." },
      { id: "4468317026", location: "Ica, Perú", note: "Misma oferta; publicación para Perú." },
      { id: "4468301996", location: "Machala, Ecuador", note: "Misma oferta; publicación para Ecuador." },
      { id: "4468300983", location: "Cochabamba, Bolivia", note: "Misma oferta; publicación para Bolivia." },
      { id: "4468317024", location: "El Alto, Bolivia", note: "Misma oferta; publicación para Bolivia." },
      { id: "4468317022", location: "Manaos, Brasil", note: "Misma oferta; publicación para Brasil." }
    ]
  },
  {
    id: "4467900415",
    scope: "latam",
    title: "DevOps Engineer (Datos y Linux) – Remoto, Latinoamérica",
    company: "FullStack",
    location: "Remoto · Latinoamérica (publicado para Brasil)",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "100% remoto; trabajo por proyecto con clientes de EE. UU.",
    experience: "3+ años",
    contract: "Tiempo completo",
    contractDetail: "Por proyecto.",
    summary: "Se integra al equipo de un cliente estadounidense con foco en administración de Linux y bases de datos, automatización con IaC, CI/CD con GitLab y monitoreo empresarial con Splunk o Dynatrace.",
    requirements: [
      "3+ años como DevOps.",
      "Administración de Linux: mantenimiento, parches, Active Directory, seguridad y respaldos.",
      "Administración y diagnóstico de bases de datos (MS SQL, PostgreSQL, MySQL).",
      "IaC y gestión de configuración (Terraform, Ansible, CloudFormation, Puppet o Chef); Docker, GitLab CI y Artifactory.",
      "Inglés avanzado, título universitario y autorización para trabajar en el país del aviso."
    ],
    stack: ["Linux", "Python", "Bash", "Java", "Terraform", "Ansible", "CloudFormation", "Puppet", "Chef", "Docker", "GitLab CI", "Artifactory", "Git", "Splunk", "Dynatrace", "MySQL", "PostgreSQL", "SQL Server", "Cursor", "Claude Code", "Copilot"],
    salaryNote: "Sin monto. Menciona «competitive pay».",
    latam: {
      level: "explicit",
      evidence: "El título dice «Remote - Latin America» y el aviso es de una red de talento para clientes de EE. UU.",
      caveat: FULLSTACK_CAVEAT
    }
  },
  {
    id: "4495542554",
    scope: "latam",
    title: "Platform Engineer – Remoto, Latinoamérica",
    company: "Tecla",
    location: "Remoto · Latinoamérica",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "Remoto en Latinoamérica para un cliente de EE. UU.",
    experience: "3+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Construye y mantiene los servicios centrales, las herramientas de despliegue y la plataforma de un cliente de Tecla, en entornos cloud y autoalojados. Usa herramientas de IA agéntica en el trabajo diario y valida lo que entrega.",
    requirements: [
      "3+ años como ingeniero de software con foco en backend, plataforma o infraestructura SaaS.",
      "Nubes AWS, Azure o GCP, Docker, Kubernetes y redes; AWS S3, RDS para PostgreSQL e IAM.",
      "Diseño de APIs, microservicios y administración segura de PostgreSQL.",
      "CI/CD y prácticas DevOps que mejoren la confiabilidad del despliegue.",
      "Inglés nativo o bilingüe (el CV debe estar en inglés)."
    ],
    stack: ["AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "PostgreSQL", "IAM", "CI/CD", "TypeScript"],
    salaryPublished: true,
    salaryOverride: "US$ 4.500 – 5.000 al mes",
    salaryNote: "El campo de sueldo de LinkedIn vino vacío, pero la descripción publica 4.500 a 5.000 USD al mes.",
    latam: {
      level: "explicit",
      evidence: "Publicado con ubicación «Latin America», en una red de talento latinoamericano para un socio de EE. UU.",
      caveat: "Pide inglés nativo o bilingüe. Publicado el 26 nov, dentro de la ventana de 30 días."
    }
  },
  {
    id: "4495807953",
    scope: "latam",
    title: "Staff Platform Engineer (AWS) – Remoto, Latinoamérica",
    company: "Coderland",
    location: "Remoto · Latinoamérica",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "100% remoto; pagos en USD.",
    experience: "10+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Lidera la infraestructura cloud, los despliegues y la confiabilidad operativa de la plataforma AI-native de un cliente: AWS, CI/CD, infraestructura como código, monitoreo, respuesta a incidentes y recuperación ante desastres.",
    requirements: [
      "Alrededor de 10+ años en ingeniería de software o experiencia equivalente.",
      "Diseño y operación de sistemas productivos en AWS.",
      "Infraestructura como código, CI/CD, Docker y arquitecturas distribuidas.",
      "Bases de datos, redes, IAM, seguridad y procesamiento asíncrono con colas.",
      "Resolución de incidentes en producción y estrategias de recuperación. Español e inglés fluido."
    ],
    stack: ["AWS", "IaC", "CI/CD", "Docker", "IAM"],
    salaryNote: "Sin monto. Los pagos son en USD, sin cifras.",
    latam: {
      level: "explicit",
      evidence: "«Región: Latinoamérica. Modalidad: Remoto». Pagos en USD.",
      caveat: "Publicado el 27 nov, dentro de la ventana de 30 días."
    }
  },
  {
    id: "4501801823",
    scope: "latam",
    title: "Principal Platform Engineer – Remoto desde LATAM",
    company: "AllianceIT",
    location: "Remoto · Latinoamérica",
    category: "SRE",
    modality: "Remoto",
    modalityDetail: "100% remoto, 40 horas semanales de lunes a viernes.",
    experience: "No indicada",
    contract: "Contrato",
    contractDetail: "Por horas, con clientes de EE. UU.",
    summary: "Define y evoluciona la arquitectura de plataforma en AWS, GCP y Azure, fija estándares de confiabilidad (SLOs, presupuestos de error, respuesta a incidentes), mejora la observabilidad y lidera la preparación para certificaciones de nube gubernamental como FedRAMP.",
    requirements: [
      "Conocimiento de varias pilas: Java/J2EE, Oracle, Postgres y frontend con React y Vue.js.",
      "Experiencia práctica en AWS, GCP o Azure, con foco en arquitectura, rendimiento y operación.",
      "Sistemas distribuidos B2B SaaS: resiliencia, escalabilidad y costo.",
      "Sistemas multirregión, recuperación ante desastres, alta disponibilidad y residencia de datos.",
      "Experiencia con FedRAMP o certificaciones equivalentes."
    ],
    stack: ["AWS", "Azure", "Google Cloud", "Java", "PostgreSQL", "SLO/SLI", "CI/CD"],
    salaryPublished: true,
    salaryOverride: "US$ 33 por hora",
    salaryNote: "El campo de sueldo de LinkedIn vino vacío, pero la descripción publica 33 USD por hora con 40 horas semanales.",
    latam: {
      level: "explicit",
      evidence: "«This is a remote position to work from LATAM collaborating with US clients».",
      caveat: ""
    }
  },
  {
    id: "4496583291",
    scope: "latam",
    title: "DevOps Engineer (GCP) – Remoto",
    company: "Skydropx LATAM",
    location: "Remoto · Latinoamérica (publicado para Perú)",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "100% remoto; horario de lunes a viernes de 8:00 a 17:00 CST (México).",
    experience: "4+ años",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Diseña, automatiza y opera infraestructura cloud en Google Cloud con Kubernetes e infraestructura como código. Mantiene pipelines CI/CD y observabilidad, resuelve incidentes críticos, hace guardias y mentoriza al equipo.",
    requirements: [
      "Inglés B2 o superior y 4+ años como DevOps, Cloud Engineer o SRE.",
      "4+ años con GCP: GKE, Cloud Run, Cloud SQL, Memorystore, Pub/Sub, IAM, VPC y balanceadores.",
      "Kubernetes en producción y Docker; IaC con Terraform; pipelines CI/CD.",
      "Linux, redes, DNS y proxies; monitoreo, observabilidad y logging; Kafka o Pub/Sub.",
      "Bash y Python, y administración de entornos de alta disponibilidad."
    ],
    stack: ["Google Cloud", "GKE", "Kubernetes", "Docker", "Terraform", "IaC", "CI/CD", "Linux", "Kafka", "Bash", "Python", "IAM"],
    salaryNote: "Sin monto. Menciona un sueldo «competitivo y negociable».",
    latam: {
      level: "explicit",
      evidence: "«Ubicación: Argentina, Colombia, México, Venezuela, Panamá, Perú. Esquema: 100% remoto».",
      caveat: "El horario sigue la hora central de México. Publicado el 1 dic."
    },
    groupNote: "Skydropx LATAM publicó el mismo puesto para Perú, Colombia y Venezuela. Se muestra una sola ficha con Perú como enlace principal.",
    alternates: [
      { id: "4498101498", location: "Colombia", note: "Misma oferta; publicación para Colombia." },
      { id: "4496579508", location: "Venezuela", note: "Misma oferta; publicación para Venezuela." }
    ]
  },
  {
    id: "4476690527",
    scope: "latam",
    title: "DevOps Engineer – Remoto desde cualquier país",
    company: "Tether.io",
    location: "Remoto · Mundial",
    category: "DevOps",
    modality: "Remoto",
    modalityDetail: "Remoto «100% Worldwide».",
    experience: "No indicada",
    contract: "Tiempo completo",
    contractDetail: "",
    summary: "Diseña y mantiene pipelines CI/CD con GitHub Actions, despliegue guiado por pruebas, contenedores con Docker, compilación y publicación de paquetes JavaScript, TypeScript y C++, y lanzamientos web, escritorio y móvil, con infraestructura como código.",
    requirements: [
      "Administración avanzada de Linux y redes: shell, paquetes, firewalls y VPN.",
      "IaC con Terraform, Ansible, AWS CDK o CloudFormation.",
      "Sistemas de compilación C++ con CMake y publicación de paquetes en NPM.",
      "Automatización CI/CD móvil y gestión de versiones, firma y distribución.",
      "Inglés excelente para equipos distribuidos globalmente."
    ],
    stack: ["GitHub Actions", "Docker", "TypeScript", "Linux", "Terraform", "Ansible", "AWS CDK", "CloudFormation", "IaC", "CI/CD", "Prometheus", "Grafana"],
    salaryNote: "Sin monto. El aviso no menciona compensación.",
    latam: {
      level: "anywhere",
      evidence: "El título dice «DevOps Engineer (100% Worldwide)» y el equipo trabaja «remotely from every corner of the world».",
      caveat: "LinkedIn lo muestra con ubicación EMEA; el título indica que se puede trabajar desde cualquier país."
    }
  },
  baires({
    id: "4505499072",
    title: "Platform Engineer (Kubernetes) – Remoto",
    location: "Remoto · publicado para Chile",
    country: "Chile",
    category: "DevOps",
    experience: "4+ años",
    summary: "Construye y mantiene plataformas internas sobre Kubernetes: clústeres de producción en varios entornos, charts de Helm, aprovisionamiento con Terraform y entrega continua con GitOps (Argo CD), con monitoreo y autorreparación.",
    requirements: [
      "4+ años en ingeniería de plataforma, DevOps o SRE.",
      "Diseño y gestión de clústeres Kubernetes de producción.",
      "Infraestructura como código con Terraform y Helm.",
      "Flujos GitOps con Argo CD.",
      "Linux, redes de contenedores y seguridad cloud-native. Inglés avanzado."
    ],
    stack: ["Kubernetes", "Helm", "Terraform", "IaC", "Argo CD", "Linux"]
  }),
  baires({
    id: "4505492617",
    title: "Senior DevOps/SRE Engineer – Remoto",
    location: "Remoto · publicado para Chile",
    country: "Chile",
    category: "SRE",
    experience: "4+ años",
    summary: "Define estrategias de DevOps y SRE, arquitecta infraestructura en AWS y Azure con foco en confiabilidad, seguridad y costo, y mantiene IaC con Terraform, pipelines CI/CD, Docker y Kubernetes. El aviso lo describe como un rol de nivel principal.",
    requirements: [
      "4+ años en roles DevOps o SRE y dominio profundo de AWS.",
      "Experiencia con Azure.",
      "Automatización y CI/CD con Terraform, GitHub y Jenkins.",
      "Administración de sistemas Windows y Linux; Docker y Kubernetes.",
      "Liderazgo técnico y mejora de la confiabilidad. Inglés avanzado."
    ],
    stack: ["AWS", "Azure", "Terraform", "IaC", "CI/CD", "GitHub", "Jenkins", "Docker", "Kubernetes", "Linux", "Windows Server"],
    groupNote: "BairesDev publicó este puesto dos veces (Chile y Río de Janeiro, con referencias distintas). Se muestra una sola ficha.",
    alternates: [
      { id: "4497018278", location: "Río de Janeiro, Brasil", note: "Mismo puesto, con referencia REF#311419." }
    ]
  }),
  baires({
    id: "4487013561",
    title: "Kubernetes Platform Engineer – Remoto",
    location: "Remoto · publicado para Paraguay",
    country: "Paraguay",
    category: "DevOps",
    experience: "4+ años",
    summary: "Lidera la evolución de la orquestación de contenedores en entornos multinube: desarrolla componentes centrales de la plataforma en Go (etcd y gestión del ciclo de vida), administra almacenamiento y redes con CSI y CNI, y define estándares de escalabilidad y seguridad.",
    requirements: [
      "4+ años en ingeniería de plataforma, DevOps o SRE.",
      "Liderar iniciativas de Kubernetes en varios clústeres.",
      "Programación en Go y diseño de componentes como CSI, CNI y etcd.",
      "RKE, almacenamiento Longhorn e infraestructura cloud-native en AWS, Azure o GCP.",
      "Inglés avanzado."
    ],
    stack: ["Kubernetes", "Go", "AWS", "Azure", "Google Cloud"]
  }),
  baires({
    id: "4505487728",
    title: "CI/CD Engineer (Kubernetes) – Remoto",
    location: "Remoto · publicado para Brasil",
    country: "Brasil",
    category: "DevOps",
    experience: "5+ años",
    summary: "Diseña y mantiene flujos automatizados de entrega de software sobre sistemas en contenedores, conectando los pipelines de desarrollo con la infraestructura moderna y vigilando los fallos dentro del ciclo de lanzamiento.",
    requirements: [
      "5+ años en DevOps o ingeniería CI/CD.",
      "Diseño, construcción y mantenimiento de pipelines CI/CD automatizados.",
      "Contenedores y administración de clústeres Kubernetes.",
      "Estandarizar mecanismos de entrega y aprovisionamiento de entornos.",
      "Inglés avanzado."
    ],
    stack: ["CI/CD", "Kubernetes"]
  }),
  baires({
    id: "4497004824",
    title: "DevOps Engineer (GCP) – Remoto",
    location: "Remoto · publicado para Brasil",
    country: "Brasil",
    category: "DevOps",
    experience: "4+ años",
    summary: "Lidera el diseño y la gestión de infraestructura cloud-native en Google Cloud: clústeres GKE, recursos en Compute Engine y Cloud Run con Terraform, pipelines con Cloud Build, redes VPC, políticas IAM y observabilidad con Stackdriver.",
    requirements: [
      "4+ años en DevOps o ingeniería cloud.",
      "Infraestructura en Google Cloud Platform y Google Kubernetes Engine.",
      "Infraestructura como código con Terraform.",
      "Pipelines CI/CD con Cloud Build.",
      "Inglés avanzado."
    ],
    stack: ["Google Cloud", "GKE", "Kubernetes", "Terraform", "IaC", "Cloud Build", "CI/CD", "Stackdriver", "IAM"]
  }),
  baires({
    id: "4487012641",
    title: "Senior Site Reliability Engineer – Remoto",
    location: "Remoto · publicado para Brasil",
    country: "Brasil",
    category: "SRE",
    experience: "5+ años",
    summary: "Construye y opera de punta a punta una capa de seguridad para agentes que se sitúa delante de Kubernetes, probablemente en Go. Diseña sistemas que escalan de unos pocos a cientos de millones de usuarios y lleva los cambios a producción con despliegues por fases y canary.",
    requirements: [
      "5+ años en Site Reliability Engineering.",
      "Diseño de sistemas distribuidos.",
      "Python o Golang y experiencia con Kubernetes.",
      "Confiabilidad en producción, con SLAs y SLOs.",
      "Despliegues seguros (canary o por fases). Inglés avanzado."
    ],
    stack: ["Kubernetes", "Go", "Python", "SLO/SLI"]
  }),
  baires({
    id: "4487023510",
    title: "Staff DevOps Engineer – Remoto",
    location: "Remoto · publicado para Perú",
    country: "Perú",
    category: "DevOps",
    experience: "7+ años",
    summary: "Impulsa estrategias de infraestructura cloud, contenedores y despliegue automatizado: arquitecturas de CI/CD, automatización del aprovisionamiento y la configuración, orquestación con Kubernetes y Docker, y seguridad y cumplimiento.",
    requirements: [
      "7+ años en DevOps e infraestructura cloud.",
      "Conocimiento experto de Kubernetes y Docker.",
      "Diseño e implementación de pipelines CI/CD.",
      "Nubes AWS, Azure o Google Cloud, y automatización de infraestructura.",
      "Inglés avanzado."
    ],
    stack: ["AWS", "Azure", "Google Cloud", "Kubernetes", "Docker", "CI/CD", "IaC"],
    groupNote: "BairesDev publicó este puesto para Perú y para Nuevo León (México), con referencias distintas. Se muestra una sola ficha con el aviso de Perú como principal.",
    alternates: [
      { id: "4487011617", location: "Nuevo León, México", note: "Mismo puesto, con referencia REF#308037." }
    ]
  }),
  baires({
    id: "4505488818",
    title: "Cloud Engineer Mid-Level (GCP y Terraform) – Remoto",
    location: "Remoto · publicado para Bolivia",
    country: "Bolivia",
    category: "DevOps",
    experience: "2+ años",
    summary: "Apoya la infraestructura en Google Cloud con aprendizaje junto a compañeros con más experiencia: escribe y actualiza código Terraform, ayuda con cargas en GKE, mantiene pipelines CI/CD y automatiza tareas pequeñas con scripts.",
    requirements: [
      "2+ años en ingeniería cloud o DevOps.",
      "Conocimiento práctico de Google Cloud Platform.",
      "Terraform e infraestructura como código.",
      "Kubernetes, idealmente GKE, y CI/CD básico.",
      "Bash o Python. Inglés avanzado."
    ],
    stack: ["Google Cloud", "GKE", "Kubernetes", "Terraform", "IaC", "CI/CD", "Bash", "Python"],
    groupNote: "BairesDev publicó este puesto dos veces para Bolivia, con referencias distintas. Se muestra una sola ficha.",
    alternates: [
      { id: "4505493644", location: "Bolivia", note: "Mismo puesto, con referencia REF#313425." }
    ]
  })
];

// Avisos alternos que se suman a fichas del primer lote.
const LATAM_ALTERNATES_FOR_EXISTING = {
  "4407591740": [
    { id: "4407584790", location: "Belo Horizonte, Brasil", note: "Misma oferta; publicación para Brasil." }
  ]
};

module.exports = { LATAM_JOBS_EXTRA, LATAM_ALTERNATES_FOR_EXISTING };
