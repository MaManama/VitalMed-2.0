# E-Prescription Funnel

## Core principle

La app **no se convierte en el emisor legal de la receta** por sí misma. La prescripción válida, cuando proceda, debe pasar por un flujo externo de receta privada electrónica homologada.

## Current architecture

1. El médico selecciona medicamento.
2. El sistema valida identidad mínima y payload obligatorio.
3. Se crea un `prescription_request`.
4. Se llama a un adapter externo.
5. El adapter devuelve estado, referencia y metadatos de entrega.
6. El paciente recibe acceso o referencia.
7. La redención se hace en farmacia.

## Implementation files

- Adapter contract: [`lib/prescriptions/adapter.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/lib/prescriptions/adapter.ts)
- Trigger desde portal médico: [`app/api/doctor/cases/prescription/route.ts`](/Users/aliciapostol/Documents/Vital%202.0/Vital%203.0/app/api/doctor/cases/prescription/route.ts)

## Required minimum data before submission

- Nombre del paciente
- Uno o dos apellidos
- Fecha de nacimiento
- DNI/NIE/pasaporte
- Principio activo
- Marca cuando esté médicamente justificada
- Dosis
- Forma farmacéutica
- Posología
- Duración
- Datos completos del prescriptor
- Dirección profesional en España
- Número de colegiado
- Fecha de prescripción
- Placeholder de firma electrónica
- Hoja de información al paciente
- Instrucciones de redención en farmacia

## Patient delivery and pharmacy redemption

- El paciente recibe email y puede recibir SMS placeholder en el MVP.
- El mensaje aclara que el acceso a la receta depende del proveedor externo.
- La farmacia española es quien dispensa.
- El producto puede mostrar referencias, QR o códigos como placeholders de UX.

## Real integration requirement

Se requiere una **integración homologada de receta electrónica privada / REMPE o equivalente operativo válido** antes de producción.

## Explicit non-goals

- No generar una receta “interna” fingiendo validez legal.
- No prometer que toda aprobación clínica termina en una receta entregada.
- No vender, enviar o dispensar medicación desde la plataforma.
