# COVEX Quality Manager — baseline y backlog V1

**Fecha de corte:** 2026-10-10. **Repositorio:** FMAcovex/covex-quality-manager. **Base de referencia:** main en 5194afe5fb672b33e299a0d9b1bb6a90bbd07647, tras el squash de PR #123. **CI de referencia:** #585 (38065843516), job quality verde, 496 pruebas unitarias comunicadas y regresiones PostgreSQL/navegador.

> Este documento es una fotografía técnica de desarrollo, no una cualificación ni una validación GMP. Lo histórico debajo de docs/CURRENT_STATUS.md y docs/ROADMAP.md describe el estado de cada rama en su momento; no es un inventario de trabajo pendiente de hoy.

## Módulos: baseline funcional

| Módulo | Situación a 2026-10-10 | Salvaguardas y fronteras |
| --- | --- | --- |
| Desviaciones | Desarrollo funcional y regresión integrados | Borradores, bloques, versiones/anexos, documentos, relaciones e histórico; conservar formularios y reglas aprobadas. |
| CAPA | Desarrollo funcional y regresión integrados | Seguimientos y eficacia, emisiones por versión, PDFs; no convertir histórico legacy sin decisión. |
| Controles de Cambios | Desarrollo funcional y regresión integrados | Solicitud, Dictamen, tareas/seguimientos, documentos y estados propios. |
| Reclamaciones | R4A + regresión conjunta R4C integradas | Partes, anexos, relaciones con CAPA/Devoluciones; preservación legacy. |
| Devoluciones | R4B + regresión conjunta R4C integradas | Productos múltiples, anexos, archivo y reglas de destino/stock; conservar su modelo operativo. |
| Auditorías | R3/R4/R5/R6 y programas anuales #123 integrados | Internas/externas, hallazgos, seguimientos, relaciones, planes, emisión Word e histórico; Word en Office por aceptar. |
| PNT/documentación controlada | P1/P2/P3 y correcciones finales #120 integradas | Maestro, revisiones, evidencia externa, acceso documental, biblioteca e importación controlada; sin inferir aprobación ni vigencia de históricos. |

**Siete módulos integrados no equivalen a siete módulos cualificados para uso GMP.** Los cierres mencionados son hitos de desarrollo y revisión funcional; cualquier defecto futuro se gestionará como cambio/incidencia limitada, no como repetición general de módulos.

## Plataforma transversal ya disponible (confirmar su aplicación por módulo)

- Next.js, React/TypeScript, Prisma y PostgreSQL; monolito modular.
- QmsRecord, UUID estables, relaciones QMS permitidas, búsqueda/navegación entre expedientes y referencias históricas.
- Borradores, snapshots, versiones y documentos asociados; historial administrativo/operativo; permisos documentales específicos en PNT (no extrapolar a autorización global).
- Maestros de departamentos, catálogos, parámetros, formularios/versiones y reglas de vencimiento; bandejas de plazos. **Envío automático de avisos no activado.**
- Indicadores de los módulos y tendencias existentes; **dashboard global con tareas y navegación es ampliación nueva**.
- Plantillas controladas con checksum y generadores Word/Excel; emisión de Programas Anuales con snapshot y bytes inmutables en #123.
- Exportación lógica de demostración y verificación técnica: **no es todavía backup corporativo ni restauración operativa acreditada**.
- CI de desarrollo con tests, PostgreSQL y navegador, sin confundirla con pruebas formales de validación.

## Diferenciar implementado, comprobado y pendiente

| Asunto | Evidencia disponible | Estado pendiente |
| --- | --- | --- |
| Programas Anuales de Auditorías | PR #123, CI #585, pruebas con fuentes oficiales internas/externas y emisiones 00/01 | Verificar presencia de las plantillas en el entorno persistente de uso; aceptación del Word en Microsoft Word, firmas, tablas y paginación |
| Plantillas internas PMAI V04 / externas PMAE V05 | Instaladas/utilizadas en entornos de ensayo de PR #123 | No suponer instaladas en servidor futuro o en otro PostgreSQL |
| Índice documental PNT | Análisis privado de 39 hojas, 821 apariciones, 817 códigos únicos; importador y conciliación probados | No se acredita carga masiva definitiva ni verificación documental individual; acordar alcance y conciliar carga real |
| Registros históricos QMS | Importadores y pruebas documentadas de los primeros hitos | Inventario, procedencia, ensayo/reconciliación y aceptación de cada migración productiva |
| Seguridad | 4B1 (D-078, D-086): login con Entra ID de tenant único, admisión local, sesiones revocables, seis perfiles configurables y autorización por operación en servidor, probados con identidad sintética | Configuración real de Entra por IT (registro de la aplicación, credenciales, HTTPS); aceptación QA/DT de los perfiles y de la segregación de funciones |
| Integridad GMP | Versiones e historial; audit trail 4B3 (D-080 a D-082): captura en PostgreSQL de las 63 operaciones de los siete módulos, journal protegido, consulta, revisión y exportación | Aceptación QA/DT de la clasificación crítica, la periodicidad de revisión y la retención; custodia externa; validación |
| IT | Demostración y documentación técnica | Instalación, HTTPS, monitorización, retención, backup/restauración, respuesta ante incidencias y soporte |
| Firmas/aprobaciones | Algunas evidencias externas registradas; PDFs firmados archivados | No existe aprobación electrónica o firma GMP corporativa integrada y validada; diseñar futuro motor |
| Parche React/Next | #123 incorpora parche pnpm para renderer integrado en Next 15.5.26 y pruebas de regresión | Registrar dependencia y retirar únicamente tras actualización comprobada; ver CI_583_R4B_DIAGNOSIS.md |

## Backlog de producto priorizado y acotado

| Clave | Prioridad | Trabajo | Evidencia de aceptación |
| --- | --- | --- | --- |
| A0 | P0 | Consolidar baseline, decisiones, documentación y candidatos a PR obsoletas | Documentos coherentes; sin código, schema, plantillas ni funcionalidades modificadas |
| UX1 | P1 · **hecho** (#126) | Maquetar mejor filtros, indicadores y controles de listados **manteniendo diseño actual** | Comparativa visual por módulo a 1440/768/390; lógica/filtros intactos |
| UX2 | P1 · **hecho** (#128, #129, #130) | Mejorar retorno con filtros/página/pestaña, formularios y errores contextualizados | Pruebas de ida y vuelta, guardado explícito, sin autosave, bloqueo de concurrencia preservado |
| KPI1 | P1 · **hecho** (D1A #131, D1B #133, D1C; indicadores por módulo) | Dashboard QMS común con tareas, próximos/vencidos, tendencias y filtros | Definiciones de KPI auditables, cero doble conteo, drill-down con filtros conservados |
| BE1 | P1 · **Hecho: A, B y C** (D-112, D-113, D-114) | Medición de SQL/paginación, carga y custodia de documentos, errores/logs. A: ficheros fuera de las lecturas por defecto y medición de los ocho módulos; B: registro de errores; C: JIT desactivado y dos consultas reescritas, sin índices nuevos porque la medición no los justificó | Línea base antes/después, índices motivados y pruebas sin regresiones |
| CI1 | P1 · **aplazado** (D-115) | Selección de tests por impacto, paralelismo y diagnóstico, batería completa programada. Aplazado: la CI actual (todas las pruebas en ~9,5 min por PR) es suficiente; diseño de referencia en `docs/superpowers/specs/2026-10-20-ci1-ci-mas-rapida-design.md` | Ninguna regresión crítica retirada; CI verde y duraciones medibles |
| SEC1 | P0 antes de GMP · **implementación técnica hecha** (4B1, 4B3; D-078, D-080–D-082, D-086) | Identidad, RBAC, autorización servidor, segregación de funciones, audit trail según riesgos. Pendiente: configuración real de Entra por IT (con IT1) y aceptación QA/DT de perfiles, segregación de funciones, clasificación crítica, revisión y retención del audit trail | Pruebas positivas/negativas, revisión con QA/IT y controles documentados |
| IT1 | P0 antes de GMP | Servidor COVEX, configuración, HTTPS, backups, restauración, operaciones | Recuperación ejecutada, accesos, monitoreo y procedimiento aprobados |
| DATA1 | P0 antes de GMP | Conciliación y carga controlada de PNT/históricos; aceptación documental. Hay importadores históricos de Desviaciones y CAPA. Los Controles de cambios no se importan: se empieza de cero al entrar en uso (D-142) | Actas de reconciliación y aceptación Word, procedencia y cambios |
| INT1 | P2 | Alertas controladas, Teams/correo y SharePoint según IT | Consentimiento/roles, idempotencia de envíos, trazabilidad y gestión de fallos |
| E2E1 | P2 · **hecho** (D-138; los ocho módulos: Desviaciones, CAPA, Controles de cambios, OOS, Reclamaciones, Devoluciones, PNT y Auditorías) | Recorridos por módulo como prueba de punta a punta en CI y vídeo de formación en la demo | Un `tour:*` por módulo en CI y su vídeo grabado en la demo |
| RET1 | P2 · **hecho** (D-140: «Crear devolución» indica la propuesta; el borrador la reserva y, al abrirse, la propuesta recibe el código; esa propuesta no ofrece crear otra; ver CURRENT_STATUS) | Encontrado por el recorrido de Reclamaciones: al crear una devolución desde la reclamación («Crear devolución»), se crea la relación pero la devolución propuesta en la reclamación sigue sin código y con el botón «Crear devolución», incluso con la reclamación cerrada, lo que permite crear un duplicado (cada clic crea otra devolución y otra relación). Tampoco la completa «Vincular devolución existente», y el campo de referencia de la propuesta es de solo lectura. A diferencia de CAPA (`fromComplaintPlanId`), la creación no indica qué propuesta cubre. Corregirlo toca una escritura capturada por el audit trail (`ComplaintDerivedAction`) | La propuesta queda con el código de la devolución creada desde ella y no ofrece crear otra |
| FEC1 | P3 · **hecho** (D-139: «hoy» con el día de Madrid en fechas propuestas, validaciones, filtros, contadores, panel y calendario; fuera, las series de Indicadores; ver CURRENT_STATUS) | Encontrado al revisar el recorrido de Devoluciones: «Nueva devolución» propone como fecha de comunicación la fecha UTC; entre las 00:00 y las 02:00 de Madrid es el día anterior (el 1 de enero, el año anterior). También, encontrado al revisar el recorrido de PNT: el registro manual de estado calcula «hoy» en UTC para rechazar vigencias futuras y para el filtro «Vigencia iniciada», así que entre las 00:00 y las 01:00/02:00 de Madrid rechaza como futura la fecha del día | Las fechas por defecto y los límites de «hoy» usan la fecha de Madrid |
| TPL1 | P2 · **hecho** (las fichas de Desviaciones, CAPA, Controles de cambios, Reclamaciones, Devoluciones, OOS y Auditorías solo ofrecen el anexo con la plantilla que usará la generación instalada; si no, explican qué falta; ver CURRENT_STATUS) | Encontrado por el recorrido de Desviaciones: con la plantilla del Anexo III registrada pero sin archivo, la ficha ofrece «Descargar plantilla oficial» y «Generar Anexo III cumplimentado»; al pulsarlos sale «Plantilla oficial no disponible». Revisar el mismo caso en el resto de módulos | La ficha solo ofrece generar o descargar con la plantilla instalada |
| TPL2 | P3 · **hecho** (cada descarga por versión solo se ofrece con la plantilla de esa versión instalada; si no, la ficha lo explica; ver CURRENT_STATUS) | Encontrado en la revisión de TPL1: las descargas por versión («Descargar Anexo III 01», «Anexo V · NN», «Descargar Anexo V histórico»…) siguen ofreciéndose aunque falte la plantilla que usan, mientras la misma ficha ya avisa de que falta | La ficha solo ofrece las descargas por versión con la plantilla de esa versión instalada |
| XLS1 | P3 · pendiente | Encontrado en la revisión del Excel sin apóstrofo (2026-11-30): los listados anuales con plantilla controlada (Desviaciones Anexo V, CAPA Anexo IV, Controles de cambios Anexo VII, Reclamaciones Anexo V, Devoluciones Anexo VI) escriben texto en línea sin estilo `quotePrefix`: al abrir no se evalúa nada, pero si alguien edita en Excel una celda que empieza por «=» y pulsa Intro, se convierte en fórmula. Protegerlo exige añadir un estilo al `styles.xml` de la plantilla aprobada, es decir, decidir si se puede tocar la plantilla | Decisión sobre la plantilla; si procede, las celdas de datos de esos listados no se convierten en fórmulas al editarlas |
| LEC1 | P2 · **hecho, entrega 1** (D-141: pestaña «Lectura», distintivo «En lectura», filtro de la biblioteca y tarea en «Mis tareas»; ver CURRENT_STATUS) | Control de quién debe leer cada revisión vigente o aprobada de un PNT y quién la tiene pendiente (el PNT impreso pasa de mano en mano). No es formación ni firma | Lectores editables en cualquier momento, plazo de 15 días por defecto, lectura propia y confirmación por Garantía de Calidad, con captura del audit trail |
| LEC2 | P2 · **hecho** (D-141, entrega 2: página «Lecturas de PNT» con pendientes por persona o PNT y asignación masiva; ver CURRENT_STATUS) | Lecturas de PNT, entrega 2: asignar a la vez varios PNT a varias personas o departamentos desde fuera de las fichas, conectado con cada PNT, y panel de lecturas pendientes por persona y por PNT | Cada asignación queda en la pestaña «Lectura» de su PNT, con las mismas reglas y permisos de D-141 |
| LEC3 | P3 · **hecho** (D-141, entrega 3: ejemplos de lecturas en la demo; el vídeo se descarta porque no se necesita; ver CURRENT_STATUS) | Lecturas de PNT, entrega 3: ejemplos ficticios de lecturas en la demo | La demo muestra PNT en lectura, vencidas y confirmadas |
| VAL1 | P0 antes de GMP | URS, evaluación de riesgos, trazabilidad requisitos-pruebas y validación de uso | Evidencias aprobadas por responsables competentes antes de liberación |

Estado actualizado el 2026-10-20: UX1, UX2, KPI1 y BE1 están integrados en `main`. SEC1 tiene la implementación técnica hecha y queda pendiente de configuración por IT y aceptación QA/DT. CI1 queda aplazado (D-115). El resto sigue pendiente.

**P0 antes de GMP** indica requisito para uso regulado, no que bloquee el desarrollo paralelo del dashboard y la UX.

## Higiene de PR abiertas — inventario, NO cierre automático

A la fecha de corte hay ocho PR abiertas antiguas: **#11, #16, #17, #19, #20, #21, #76 y #112**. Todas deben tratarse como candidatas a obsoletas, no como ramas listas para fusionar.

- #11 (CC): contrastar con las PR posteriores de Controles de Cambios ya integradas.
- #16 y #17 (Hito 10.1): contrastar correcciones, relaciones y UX con la evolución transversal.
- #19, #20 y #21 (Hito 10.2): contrastar plantillas, anexos y campos frente a lo desarrollado después por cada módulo; podría haber diferencias que se deban documentar.
- #76: plan de revisión anterior, reemplazado en la práctica por revisiones y roadmap actual; candidato claro a cierre.
- #112: PNT P3C-2 alternativo; comparar explícitamente con #113, #115 y #120 antes de descartar alguna capacidad.

**Regla:** inspeccionar diff y cambios efectivos en main; registrar qué PR posterior sustituye cada una; cerrar solo si está cubierta o se rechaza expresamente, con comentario y enlace, **sin merge**. La PR A se limita a inventario y decisión; no cierra las ocho.

**Revisión del 2026-10-20.** Se contrastó el diff de cada PR con `main`.

| PR | Resultado | Sustituida por |
| --- | --- | --- |
| #11 (Controles de cambios) | Cerrada. La importación histórica 2025–2026 no se traslada: se empieza de cero (D-142) | #12, #94–#97, #146, #173 |
| #16 y #17 (Hito 10.1) | Cerradas. La vinculación libre `RELATED_TO` y las relaciones de Control de Cambios se rechazaron (D-018, D-047, D-083) | #18, #22, #23, #28–#31, #33–#36, #66 |
| #76 (plan de revisión) | Cerrada | Roadmap vigente; R1–R4, #126, #128–#130 |
| #112 (PNT P3C-2) | Cerrada; nada exclusivo | #113, #115, #120 |
| #19, #20 y #21 (Hito 10.2) | Cerradas tras D-116: se añade el turno en Desviaciones; los nombres de aprobación se rellenan a mano y el Anexo V de Devoluciones lo cumplimenta el cliente | #22, #23, #30, #31, #182–#184, #189 |

Campos de #19–#21 que estaban pendientes, resueltos en D-116:

- **Desviaciones, «Turno»:** no existe el campo y el Anexo III lo deja en blanco.
- **Desviaciones, validación QA y aprobación final:** sin nombres en las tablas 1 y 4 del Anexo III.
- **CAPA, «Emitido / revisado / aprobado por»:** sin nombres en el Anexo III.
- **Devoluciones, Anexo V:** sin las casillas estructuradas de evidencias del cliente (documento de suministro o albarán, registros de temperatura, «Otra documentación») ni el responsable técnico de la entidad.

## Registro y verificación

Fuentes primarias: ramas y commits de GitHub, CI #585, PR #104 (R4C), #113/#115/#120 (PNT), #117/#119/#121/#122/#123 (Auditorías), documentos específicos de docs/. Revisar cambios posteriores a la fecha de corte antes de usar este inventario.

Documentos relacionados: ROADMAP.md (plan vigente), QMS_TARGET_ARCHITECTURE.md (arquitectura objetivo), DECISIONS.md (decisiones cerradas), CURRENT_STATUS.md (registro histórico).
