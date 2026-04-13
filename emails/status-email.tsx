import { Body, Container, Head, Html, Link, Preview, Section, Text } from "@react-email/components";

export default function StatusEmail({
  preview,
  body,
  statusUrl
}: {
  preview: string;
  body: string;
  statusUrl?: string;
}) {
  return (
    <Html lang="es">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: "#f7f3ea", fontFamily: "Georgia, serif", padding: "24px" }}>
        <Container
          style={{
            backgroundColor: "#ffffff",
            padding: "32px",
            borderRadius: "24px",
            maxWidth: "560px"
          }}
        >
          <Section>
            <Text style={{ fontSize: "26px", fontWeight: "bold", color: "#103029" }}>VitalMed</Text>
            <Text style={{ fontSize: "16px", color: "#33423e", lineHeight: "1.6" }}>{body}</Text>
            {statusUrl ? (
              <Link href={statusUrl} style={{ color: "#14584d", fontSize: "15px" }}>
                Ver estado del caso
              </Link>
            ) : null}
            <Text style={{ fontSize: "13px", color: "#5f6b67", marginTop: "24px" }}>
              No vendemos medicamentos. La dispensación se realiza en farmacia.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
