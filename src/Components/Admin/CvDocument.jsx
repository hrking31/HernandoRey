import { Document, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { buildResume, emptyData } from "../../content/cvStore";

// PDF del CV pensado para que lo lean los sistemas de selección (ATS): una
// sola columna, texto real, sin iconos ni tablas y en el orden Perfil →
// Experiencia → Educación → Habilidades → Proyectos → Idiomas.
// Se carga solo desde el panel (import dinámico en CvUpload) para no engordar
// el sitio público. Usa Helvetica, que ya viene incluida: no descarga fuentes.
const ACCENT = "#d9480f";
const FG = "#1d1f24";
const MUTED = "#555a65";
const RULE = "#dcdad5";

const s = StyleSheet.create({
  page: {
    paddingTop: 30,
    paddingBottom: 30,
    paddingHorizontal: 42,
    fontFamily: "Helvetica",
    fontSize: 10,
    lineHeight: 1.36,
    color: FG,
  },
  header: { paddingBottom: 8, borderBottomWidth: 2.5, borderBottomColor: ACCENT },
  name: { fontFamily: "Helvetica-Bold", fontSize: 26, lineHeight: 1.1 },
  role: { fontSize: 12, color: ACCENT, marginTop: 3 },
  contact: { flexDirection: "row", flexWrap: "wrap", marginTop: 6, fontSize: 9, color: MUTED },
  contactItem: { marginRight: 12 },
  section: { marginTop: 11 },
  h2: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    color: ACCENT,
    marginBottom: 5,
    paddingBottom: 3,
    borderBottomWidth: 1,
    borderBottomColor: RULE,
  },
  row: { flexDirection: "row", justifyContent: "space-between" },
  h3: { fontFamily: "Helvetica-Bold", fontSize: 10.5 },
  when: { fontSize: 9, color: MUTED },
  bullet: { flexDirection: "row", marginTop: 3 },
  dot: { width: 10 },
  grow: { flex: 1 },
  bold: { fontFamily: "Helvetica-Bold" },
  gap: { marginTop: 6 },
  tight: { marginTop: 2 },
});

// "Proyecto: descripción" → el nombre (antes de los dos puntos) en negrita.
function Lead({ text }) {
  const i = text.indexOf(": ");
  if (i === -1) return <Text>{text}</Text>;
  return (
    <Text>
      <Text style={s.bold}>{text.slice(0, i + 1)}</Text>
      {text.slice(i + 1)}
    </Text>
  );
}

// +573028446805 → +57 302 844 6805
const prettyPhone = (p) => p.replace(/^\+57(\d{3})(\d{3})(\d{4})$/, "+57 $1 $2 $3");
const noProtocol = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export default function CvDocument({ lang = "es", data = emptyData, skills = [] }) {
  const r = buildResume(data, lang);
  const fullName = `${r.firstName[0]}${r.firstName.slice(1).toLowerCase()} ${r.lastName[0]}${r.lastName
    .slice(1)
    .toLowerCase()}`;

  return (
    <Document title={`CV ${fullName}`} author={fullName} language={lang}>
      <Page size="A4" style={s.page}>
        <View style={s.header}>
          <Text style={s.name}>{fullName}</Text>
          <Text style={s.role}>{r.jobTitle}</Text>
          <View style={s.contact}>
            <Text style={s.contactItem}>{r.address}</Text>
            <Text style={s.contactItem}>{r.email}</Text>
            <Text style={s.contactItem}>{prettyPhone(r.phone)}</Text>
            {r.links.map((l) => (
              <Link key={l.link} src={l.link} style={[s.contactItem, { color: MUTED, textDecoration: "none" }]}>
                {noProtocol(l.link)}
              </Link>
            ))}
          </View>
        </View>

        <View style={s.section}>
          <Text style={s.h2}>{r.ui.about.toUpperCase()}</Text>
          <Text>{r.professionalSummary}</Text>
        </View>

        <View style={s.section}>
          <Text style={s.h2}>{r.ui.experience.toUpperCase()}</Text>
          {r.employmentHistory.map((job, i) => (
            <View key={`${job.jobTitle}-${job.startDate}`} style={i ? s.gap : undefined} wrap={false}>
              <View style={s.row}>
                <Text style={s.h3}>
                  {job.jobTitle} · {job.employer}
                </Text>
                <Text style={s.when}>
                  {job.startDate} – {job.endDate}
                </Text>
              </View>
              {job.achievements.map((text) => (
                <View key={text} style={s.bullet}>
                  <Text style={s.dot}>•</Text>
                  <View style={s.grow}>
                    <Lead text={text} />
                  </View>
                </View>
              ))}
            </View>
          ))}
        </View>

        <View style={s.section} wrap={false}>
          <Text style={s.h2}>{r.ui.education.toUpperCase()}</Text>
          {r.education.map((e, i) => (
            <View key={e.degree} style={[s.row, i ? s.tight : {}]}>
              <Text style={s.bold}>
                {e.degree}, {e.school}
              </Text>
              <Text style={s.when}>{e.graduationDate}</Text>
            </View>
          ))}
        </View>

        {/* Las habilidades salen de Tecnologías; sin ninguna, no hay sección. */}
        {skills.length > 0 && (
          <View style={s.section} wrap={false}>
            <Text style={s.h2}>{r.ui.skills.toUpperCase()}</Text>
            {skills.map((line, i) => (
              <View key={line} style={i ? s.tight : undefined}>
                <Lead text={line} />
              </View>
            ))}
          </View>
        )}

        <View style={s.section} wrap={false}>
          <Text style={s.h2}>{r.ui.projects.toUpperCase()}</Text>
          {r.projects.map((p, i) => (
            <View key={p.name} style={i ? s.gap : undefined}>
              <Text style={s.h3}>{p.name}</Text>
              <Text>{p.description}</Text>
            </View>
          ))}
        </View>

        <View style={s.section} wrap={false}>
          <Text style={s.h2}>{r.ui.languages.toUpperCase()}</Text>
          <Text>{r.languages.join(" · ")}</Text>
        </View>
      </Page>
    </Document>
  );
}
