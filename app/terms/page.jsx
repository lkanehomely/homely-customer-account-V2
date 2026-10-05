import LegalPage from "@/components/LegalPage";

export const metadata = {
  title: "Terms of Use · Homely",
  description:
    "The terms that apply to your use of the Homely customer account and partner portal.",
};

export default function Terms() {
  return (
    <LegalPage title="Terms of Use" lastUpdated="October 2026">
      <p className="todo">
        <b>Scaffold.</b> This is a working first draft to be reviewed and finalised
        by Homely Technologies Limited before go-live. The remaining <b>[TBC]</b>
        markers (company number and final liability clause) need legal sign-off.
        These terms govern use of the account app and partner portal — your
        separate rent-to-own tenancy, purchase and partnership agreements are
        covered by their own contracts.
      </p>

      <h2>1. About these terms</h2>
      <p>
        These Terms of Use (the &quot;Terms&quot;) govern your access to and use
        of the Homely customer account and the Homely partner portal (together,
        the &quot;Service&quot;) operated by{" "}
        <strong>Homely Technologies Limited</strong>, 33 Dawson Street, Dublin
        2, D02 V974, Ireland (company number [TBC]). By creating an account or
        signing in, you agree to these Terms.
      </p>
      <p>
        If you do not agree, do not use the Service. Your separate rent-to-own
        tenancy, purchase and partnership agreements are set out in their own
        contracts.
      </p>

      <h2>2. What the Service is</h2>
      <p>
        The <strong>customer account</strong> lets Homely customers explore
        available homes, submit and track an application, upload required
        documents, see their homeownership journey stage, and (once moved in)
        follow their rent-to-own payments and progress.
      </p>
      <p>
        The <strong>partner portal</strong> lets Homely&apos;s investors and
        development partners view the developments they are associated with,
        shared documents, and relevant payment records. Partner access is
        invitation-only.
      </p>
      <p>
        The Service is not a channel for completing a tenancy, exercising a
        purchase option, or making legally binding instructions — those happen
        through the dedicated contracts and the Homely team.
      </p>

      <h2>3. Your account</h2>
      <p>
        To use the customer account you must create an account yourself (or be
        invited by a Homely staff member). Partners receive accounts by
        invitation from Homely. You are responsible for:
      </p>
      <ul>
        <li>Keeping your sign-in details confidential.</li>
        <li>All activity carried out under your account.</li>
        <li>Notifying us promptly if you suspect unauthorised use.</li>
      </ul>
      <p>You must be at least 18 years old to hold an account.</p>

      <h2>4. Information you give us</h2>
      <p>
        You agree that the personal, household, financial and document
        information you give us is accurate and up to date to the best of your
        knowledge. We may rely on it to assess your application, match you with
        a home, and progress your journey. Giving us materially false
        information may lead us to withdraw an application or close your
        account.
      </p>
      <p>
        Our handling of this information is explained in our{" "}
        <a href="/privacy">Privacy Policy</a>.
      </p>

      <h2>5. Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>
          Attempt to access accounts, systems or data you are not authorised to
          access.
        </li>
        <li>
          Interfere with or disrupt the Service, our infrastructure, or other
          users&apos; use of the Service.
        </li>
        <li>
          Upload malicious content, or content that is unlawful, infringes
          others&apos; rights, or that you do not have permission to share.
        </li>
        <li>
          Scrape or redistribute content from the Service other than for your
          own personal use (customers) or the purposes of your partnership with
          Homely (partners).
        </li>
      </ul>

      <h2>6. Content you upload</h2>
      <p>
        You keep ownership of documents and content you upload. You grant Homely
        a licence to store, display and process them for the purposes of
        operating the Service and progressing your application or
        relationship — as described in our{" "}
        <a href="/privacy">Privacy Policy</a>.
      </p>

      <h2>7. Intellectual property</h2>
      <p>
        The Service, its design, code, text, logos, and other content are owned
        by Homely Technologies Limited or our licensors. You get a personal,
        non-exclusive, non-transferable right to use the Service for the purpose
        described above.
      </p>

      <h2>8. Availability and changes</h2>
      <p>
        We aim to keep the Service available but do not guarantee uninterrupted
        availability. We may change, suspend or discontinue features from time
        to time. We will give reasonable notice of material changes where
        practical.
      </p>

      <h2>9. Ending your use of the Service</h2>
      <p>
        You can close your account at any time by contacting the Homely team. We
        may suspend or close your account if you materially breach these Terms,
        or if we are legally required to.
      </p>
      <p>
        Closing your account ends your access to the Service. It does not by
        itself change your separate tenancy, purchase or partnership
        obligations with Homely.
      </p>

      <h2>10. Liability</h2>
      <p>
        We provide the Service with reasonable skill and care, but to the extent
        permitted by law we are not liable for indirect or consequential losses
        arising from your use of the Service, or for loss of data caused by
        events outside our reasonable control. Nothing in these Terms limits our
        liability for death or personal injury caused by our negligence, for
        fraud, or for any other liability that cannot be limited by Irish law.
        [TBC — final liability wording and any caps to be confirmed with
        legal.]
      </p>

      <h2>11. Governing law</h2>
      <p>
        These Terms are governed by the laws of Ireland. The courts of Ireland
        have exclusive jurisdiction over any dispute arising out of or in
        connection with these Terms or your use of the Service.
      </p>

      <h2>12. Changes to these Terms</h2>
      <p>
        We may update these Terms from time to time. We will post the updated
        version here and change the &quot;Last updated&quot; date. For material
        changes we will notify you by email.
      </p>

      <h2>13. Contact</h2>
      <p>
        Questions about these Terms? Email{" "}
        <a href="mailto:info@ownhomely.com">info@ownhomely.com</a> or write to
        Homely Technologies Limited, 33 Dawson Street, Dublin 2, D02 V974,
        Ireland.
      </p>
    </LegalPage>
  );
}
