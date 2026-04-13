# Launch Checklist Spain

## Legal and regulatory

- Revisar toda la copy pública con counsel local.
- Validar base jurídica, roles RGPD y flujos de consentimiento.
- Validar contrato(s) con médicos independientes.
- Validar flujo homologado de receta privada electrónica.
- Validar conservación documental y trazabilidad.

## Clinical governance

- Medical lead firma red flags y criterios de indicación.
- Medical lead firma checklist de validación previa a prescripción.
- Medical lead firma scripts de counseling.
- Definir SOP para live calls, escalados, urgencias y derivaciones.

## Product and security

- Sustituir dataset demo por Supabase.
- Añadir RLS y separación de roles.
- Activar logging persistente y alertas.
- Completar uploads clínicos en Storage.
- Rotar `APP_SECRET`.
- Endurecer cookies `secure` en producción.

## Payments and notifications

- Configurar Stripe live.
- Probar webhooks.
- Configurar Resend con dominio verificado.
- Generar recibo/factura PDF real.
- Documentar política de reembolso.

## Operations

- Verificar credenciales y colegiación de médicos.
- Definir SLA de revisión.
- Definir ventanas de soporte.
- Capacitar a admins en asignación, reembolsos y escalados.

## Content and quality

- Revisar FAQs, disclaimers y textos de error.
- Confirmar enlaces AEMPS/CIMA por producto.
- Probar flujo completo con paciente demo y farmacia/receta demo.
- Registrar decisiones pendientes antes de abrir tráfico.
