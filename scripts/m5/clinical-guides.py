"""Generate the six course handouts with Python 3 and ReportLab."""
from pathlib import Path
import reportlab
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph

out = Path(__file__).resolve().parents[2] / "public" / "guide"
out.mkdir(exist_ok=True)
for font, file in [("Body", "Vera"), ("Bold", "VeraBd")]:
    pdfmetrics.registerFont(TTFont(font, str(Path(reportlab.__file__).parent / "fonts" / (file+".ttf"))))
pdfmetrics.registerFontFamily("Body", normal="Body", bold="Bold")
width, height = A4
ink, green, purple = "#103f36", "#006448", "#604088"

def guide(lang, course):
    def tr(it, en, es):
        return {"it": it, "es": es, "en": en}[lang]

    nurse = course == "infermieri"
    who = tr("Infermieri", "Nurses", "Enfermería") if nurse else tr("Medici", "Doctors", "Médicos")
    degree = tr("Infermieristica", "nursing", "Enfermería") if nurse else tr("Medicina e Chirurgia", "medicine", "Medicina")
    profession = tr("infermieristica", "nursing", "de enfermería") if nurse else tr("medica", "medicine", "médica")
    title = tr("Attività clinica in Italia", "Clinical training in Italy", "Prácticas clínicas en Italia")
    c = Canvas(str(out/f"attivita-clinica-{course}-{lang}.pdf"), pagesize=A4, invariant=True, lang=lang)
    c.setTitle(title+" | "+who)
    c.setAuthor("Salute pediatrica globale")
    accent = purple if nurse else green

    def paragraph(txt, y, size=11.2, font="Body", color=ink, x=42, w=width-84):
        p = Paragraph(txt, ParagraphStyle("style", fontName=font, fontSize=size, leading=size*1.40, textColor=HexColor(color)))
        _, h = p.wrap(w, height)
        p.drawOn(c, x, y-h)
        return y-h

    def page(number, heading):
        c.setFillColor(HexColor(accent))
        c.rect(0,height-7,width,7,fill=1,stroke=0)
        paragraph("Università degli Studi di Roma Tor Vergata  /  Ospedale Pediatrico Bambino Gesù",height-28,10,"Bold",accent)
        paragraph(tr("CORSO DI PERFEZIONAMENTO", "ADVANCED COURSE", "CURSO DE PERFECCIONAMIENTO")+"    /    "+who.upper(),height-53,9,"Bold",accent)
        c.setStrokeColor(HexColor("#ccdbd6"))
        c.line(42,52,width-42,52)
        paragraph(tr("Guida informativa", "Information guide", "Guía informativa")+"   /   "+who+"   /   "+lang.upper(),39,9,"Bold",accent)
        c.setFont("Body",9)
        c.drawRightString(width-42,29,f"{number} / 2")
        return paragraph(heading,height-75,23,"Bold")-14

    def section(txt, y):
        return paragraph(txt,y-9,13,"Bold",accent)-8

    def item(txt, y):
        c.setStrokeColor(HexColor(accent))
        c.rect(43,y-11,7,7,fill=0,stroke=1)
        return paragraph(txt,y,x=61,w=width-103)-9

    def highlight(txt, y):
        p = Paragraph(txt,ParagraphStyle("box", fontName="Body", fontSize=10.7,leading=15,textColor=HexColor(ink)))
        _, h = p.wrap(width-112, height)
        c.setFillColor(HexColor("#f4f0fb" if nurse else "#eaf6f0"))
        c.roundRect(42,y-h-23,width-84,h+23,9,fill=1,stroke=0)
        p.drawOn(c,56,y-h-11)
        return y-h-35

    def finish(y):
        assert y > 54, (lang,course,y)
        print(lang,course,round(y))
        c.showPage()

    y = page(1,title)
    y = highlight(tr(
        "<b>In fase di candidatura</b> consulta questa guida per organizzarti. Presenta solo gli allegati richiesti dal modulo di ammissione. Per l’autorizzazione temporanea, attendi la conferma di ammissione e le istruzioni della segreteria prima di inviare documenti o sostenere spese.",
        "<b>When applying for the course</b>, use this guide to plan ahead. Submit only the documents listed in the admission form. For temporary authorisation, wait for confirmation of admission and instructions from the course office before sending documents or paying fees.",
        "<b>Al solicitar la admisión</b>, consulta esta guía para organizarte. Adjunta solo lo que pide el formulario de admisión. Para la autorización temporal, espera la confirmación de tu admisión y las instrucciones de la secretaría antes de enviar documentos o asumir gastos."), y)
    y = paragraph(tr(
        f"Questa guida riguarda chi ha esclusivamente cittadinanza extra UE e ha conseguito il titolo in {degree} in un Paese extra UE. Per altri profili, verifica con la segreteria quali documenti servono.",
        f"This guide is for non-EU citizens who qualified in {degree} outside the EU. If your circumstances differ, ask the course office which documents apply.",
        f"Esta guía se dirige a personas con ciudadanía extracomunitaria y título de {degree} obtenido fuera de la UE. En otros casos, consulta a la secretaría qué documentos te corresponden."),y)-7
    if nurse:
        y = paragraph(tr(
            "Indicazioni orientative adattate all’assistenza infermieristica. La segreteria e la struttura ospitante confermeranno procedura, modulo e requisiti applicabili.",
            "These guidelines have been adapted for nursing. The course office and host institution will confirm the procedure, form and applicable requirements.",
            "Orientaciones adaptadas a la práctica de enfermería. La secretaría y la institución de acogida confirmarán el procedimiento, el formulario y los requisitos aplicables."),y,10.3,"Bold",accent)-6
    y = section(tr("Informati subito sui tempi di rilascio", "Check processing times early", "Consulta los plazos de expedición con antelación"),y)
    for txt in [
        tr(f"<b>Titolo in {degree}.</b> Informati su come ottenere una copia autenticata e un certificato nominativo dell’università con la durata legale del corso e gli esami superati.",
           f"<b>Degree in {degree}.</b> Ask how to obtain a certified copy and a university certificate in your name showing the official programme length and examinations passed.",
           f"<b>Título de {degree}.</b> Averigua cómo obtener una copia autenticada y un certificado universitario a tu nombre con la duración oficial de la carrera y los exámenes aprobados."),
        tr(f"<b>Abilitazione e iscrizione professionale.</b> Se previste nel Paese in cui eserciti, informati sulle copie autenticate dell’abilitazione alla professione {profession} e dell’iscrizione all’ordine, consiglio o registro competente.",
           f"<b>Licence and professional registration.</b> Check how to obtain certified copies of your licence to practise {profession} and registration with the relevant professional body, where required in the country where you practise.",
           f"<b>Habilitación e inscripción profesional.</b> Si se exigen en el país donde ejerces, consulta cómo obtener copias autenticadas de la habilitación para la práctica {profession} y de la inscripción en el colegio, consejo o registro competente."),
        tr("<b>Dichiarazione di valore.</b> Chiedi all’Ambasciata o al Consolato d’Italia nel Paese del titolo quali sono i tempi e le modalità per ottenere l’originale. Vedi la seconda pagina.",
           "<b>Declaration of value (Dichiarazione di valore).</b> Ask the Italian embassy or consulate in the country that issued your degree about appointments and processing times for the original. See page 2.",
           "<b>Declaración de valor (Dichiarazione di valore).</b> Consulta los plazos y trámites para obtener el original en la Embajada o el Consulado de Italia en el país del título. Véase la página 2.")]:
        y = item(txt,y)
    y = section(tr("Attendi prima di richiedere questi due certificati", "Wait before requesting these two certificates", "Espera antes de solicitar estos dos certificados"),y)
    y = paragraph(tr(
        "Chiedili all’autorità competente del Paese di origine o provenienza quando conosci la data di presentazione della domanda di autorizzazione. Alla presentazione, entrambi gli originali devono essere stati rilasciati <b>da non più di tre mesi</b>.",
        "Once you know when the authorisation request will be filed, contact the competent authority in your country of origin or the country you come from. Both originals must be <b>no more than three months old</b> on the filing date.",
        "Cuando sepas la fecha de presentación de la solicitud de autorización, pídelos a la autoridad competente del país de origen o procedencia. Ambos originales deben tener <b>una antigüedad máxima de tres meses</b> en esa fecha."),y)-8
    y = item(tr("<b>Good Standing.</b> Attesta l’assenza di divieti o sospensioni disciplinari o amministrative dall’esercizio professionale.","<b>Certificate of good standing.</b> Confirms there are no disciplinary or administrative bans or suspensions affecting your right to practise.","<b>Certificado de buena conducta profesional (Good Standing).</b> Acredita que no tienes prohibiciones ni suspensiones disciplinarias o administrativas para ejercer."),y)
    y = item(tr("<b>Certificato di assenza di impedimenti penali</b> all’esercizio della professione.","<b>Certificate of criminal clearance</b> confirming that you are legally free to practise your profession.","<b>Certificado de ausencia de impedimentos penales</b> para el ejercicio de la profesión."),y)
    finish(y)
    y = page(2,tr("Dopo la conferma di ammissione","After admission is confirmed","Tras la confirmación de admisión"))
    y = highlight(tr("La segreteria ti indicherà i documenti da caricare nell’area personale e come consegnare gli originali. La struttura ospitante cura la trasmissione della pratica. L’ammissione al corso e il caricamento dei PDF non autorizzano lo svolgimento di attività cliniche.",
        "The course office will tell you which documents to upload to your account and how to provide originals. The host institution handles submission. Neither admission nor uploading PDFs gives you permission to perform clinical activities.",
        "La secretaría te indicará qué documentos subir a tu área personal y cómo entregar los originales. La institución de acogida tramita la solicitud. Ni la admisión ni la carga de los PDF autorizan por sí solas a realizar actividades clínicas."),y)
    y = section(tr("Completa la pratica","Complete your documentation","Completa el expediente"),y)
    for txt in [
        tr(f"<b>Domanda per attività clinica {profession} (Modello S).</b> Usa la versione confermata dalla segreteria. Compila in stampatello, indica il titolo nella lingua originale, il Paese di conseguimento e i dati dell’ente organizzatore e del referente forniti dalla segreteria. Inserisci data e firma.",
           f"<b>Application for clinical training in {degree} (Form S).</b> Use the version confirmed by the course office. Write in block capitals. Give your degree title in its original language, the country of award and the organiser’s details and contact person as supplied by the office. Date and sign the form.",
           f"<b>Solicitud para la práctica clínica {profession} (Modelo S).</b> Utiliza la versión confirmada por la secretaría. Rellénala en letra de imprenta, indica el título en su idioma original, el país de expedición y los datos de la entidad organizadora y de la persona de contacto facilitados por la secretaría. Añade la fecha y firma."),
        tr("<b>Documento di identità.</b> Copia di un documento valido con la tua firma. In caso di dati anagrafici discordanti, allega un’attestazione che i documenti si riferiscono alla stessa persona.",
           "<b>Identification.</b> Copy of a valid ID bearing your signature. If personal details differ, include proof that the documents refer to the same person.",
           "<b>Identificación.</b> Copia de un documento vigente con tu firma. Si los datos difieren, adjunta una certificación que acredite que corresponden a la misma persona."),
        tr("<b>Responsabilità professionale.</b> Allega la prova dell’assicurazione o di una copertura individuale o collettiva equivalente.",
           "<b>Professional liability.</b> Include proof of insurance or equivalent individual or group cover.",
           "<b>Responsabilidad profesional.</b> Adjunta un justificante del seguro o de una cobertura individual o colectiva equivalente."),
        tr("<b>Bollo di 16 euro.</b> Attendi le indicazioni della segreteria su applicabilità e pagamento.",
           "<b>€16 stamp duty.</b> Wait for the course office to confirm whether and how to pay.",
           "<b>Timbre fiscal de 16 euros.</b> Espera a que la secretaría confirme si corresponde y cómo pagarlo.")]:
        y = item(txt,y)
    y = section(tr("Controlla la dichiarazione di valore", "Check the declaration of value", "Revisa la declaración de valor"),y)
    y = paragraph(tr(
        f"Verifica che attesti la competenza dell’istituto che ha rilasciato il titolo, i requisiti scolastici di accesso, la durata del corso, l’abilitazione alla professione {profession} nel Paese del titolo e l’autenticità del titolo e della firma. Se manca l’attestazione di autenticità, verifica la legalizzazione o l’apostille necessaria.",
        f"Check that it covers the awarding institution’s authority, prior schooling required, programme length, eligibility to practise {profession} in the country of award, and authenticity of the degree and signature. If authenticity is not certified, check the legalisation or apostille requirements.",
        f"Comprueba que acredite la competencia de la institución emisora, la escolaridad previa exigida, la duración de la carrera, la habilitación para la práctica {profession} en el país del título y la autenticidad del título y la firma. Si no acredita la autenticidad, consulta cómo legalizar o apostillar el título."),y)-5
    y = section(tr("Copie, legalizzazione e traduzioni", "Copies, legalisation and translations", "Copias, legalización y traducciones"),y)
    y = paragraph(tr(
        "Per le copie autenticate e la legalizzazione dei titoli rivolgiti alla rappresentanza italiana competente. Dove prevista, è ammessa l’apostille dell’Aia. Accompagna i documenti in lingua straniera con una traduzione italiana certificata dalla rappresentanza italiana nel Paese di rilascio oppure asseverata presso un tribunale italiano.",
        "Ask the relevant Italian embassy or consulate about certified copies and legalisation of qualifications. A Hague apostille may be used where applicable. Documents in other languages need an Italian translation certified by the Italian mission in the country of issue or sworn before an Italian court.",
        "Consulta a la representación italiana competente sobre copias autenticadas y legalización de títulos. Cuando proceda, se admite la apostilla de La Haya. Los documentos en lengua extranjera deben llevar una traducción al italiano certificada por la representación italiana en el país de expedición o jurada ante un tribunal italiano."),y)-5
    y = section(tr("A cura della struttura ospitante","What the host institution provides","A cargo de la institución de acogida"),y)
    tutor = tr("un tutor infermieristico abilitato","a licensed nursing supervisor","un tutor de enfermería habilitado") if nurse else tr("un medico tutor abilitato, dipendente della struttura","a licensed doctor employed by the institution","un médico tutor habilitado y empleado por la institución")
    y = paragraph(tr(f"Il Direttore generale dell’ente organizzatore dichiara il nome e la durata del corso e conferma che l’attività si svolge solo nella struttura, sotto la supervisione costante di {tutor}.",
        f"The director general of the organising institution confirms the course name and duration and that clinical activities take place only on site under the continuous supervision of {tutor}.",
        f"La Dirección General de la entidad organizadora certifica el nombre y la duración del curso y que las actividades se realizan solo en la institución bajo la supervisión permanente de {tutor}."),y)-7
    label = tr("Scarica il Modello S in formato PDF dalla pagina del corso.",
               "Download Form S in Italian (PDF) from the course page.",
               "Descarga el Modelo S en italiano (PDF) desde la página del curso.")
    y = paragraph(label,y,9.5,"Bold",accent)
    if not nurse:
        link = "https://www.salute.gov.it/new/it/servizi-online/profs-rtenc-s/autorizzazione-temporanea-allo-svolgimento-di-attivita-clinica-di/"
        y = paragraph('<link href="'+link+'"><u>'+tr("Ministero della Salute · Modello S e Allegato S","Italian Ministry of Health · Form S and Annex S","Ministerio de Salud italiano · Modelo S y Anexo S")+'</u></link>',y,9.5,"Bold",green)
    finish(y)
    c.save()

for language in ["it","en","es"]:
    for slug in ["medici","infermieri"]:
        guide(language,slug)
