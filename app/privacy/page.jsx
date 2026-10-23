import LegalPage from "@/components/LegalPage";

export const metadata = {
  title: "Privacy Policy · Homely",
  description:
    "How Homely Technologies Limited collects, uses and protects your personal data on the Homely customer account and partner portal.",
};

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy" lastUpdated="October 2026">
      <h2>1. Who we are</h2>
      <p>
        This Privacy Policy applies to the Homely customer account and the
        Homely partner portal (together, the &quot;Service&quot;) available at{" "}
        <strong>account.ownhomely.com</strong>. The data controller is:
      </p>
      <p>
        <strong>Homely Technologies Limited</strong>
        <br />
        33 Dawson Street, Dublin 2, D02 V974, Ireland
        <br />
        Company number: 724457
        <br />
        Email:{" "}
        <a href="mailto:info@ownhomely.com">info@ownhomely.com</a>
      </p>
      <p>
        &quot;We&quot;, &quot;us&quot; and &quot;our&quot; refer to Homely
        Technologies Limited.
      </p>
      <p>
        The Service has two audiences, and some sections below apply to one or
        the other:
      </p>
      <ul>
        <li>
          <strong>Customers</strong>, people exploring, applying for, or living
          in a Homely rent-to-own home.
        </li>
        <li>
          <strong>Partners</strong>, investors and development partners who
          access the Homely partner portal by invitation.
        </li>
      </ul>

      <h2>2. What personal data we collect</h2>

      <h3>From customers</h3>
      <ul>
        <li>
          <strong>Account details</strong>, name, email, phone number, date of
          birth, home address.
        </li>
        <li>
          <strong>Household and application data</strong>, employment status,
          household income, savings, co-applicant details, home preferences,
          county, timeline, and the home or homes you&apos;re interested in.
        </li>
        <li>
          <strong>Uploaded documents</strong>, identity, income, affordability
          and legal documents you upload during the application process.
        </li>
        <li>
          <strong>Account activity</strong>, your journey stage, saved and
          viewed homes, viewings booked, waitlist entries, and the status of
          each required document.
        </li>
        <li>
          <strong>Payment data</strong> (once you move in), the record of your
          rent-to-own payments, your plan terms, and related balances. We do not
          store full card or bank credentials; payment processors handle those.
        </li>
      </ul>

      <h3>From partners</h3>
      <ul>
        <li>
          <strong>Account and contact details</strong> provided by Homely staff
          when your access is set up.
        </li>
        <li>
          <strong>Portfolio and payment data</strong>, the developments you are
          associated with, documents shared with you, and payment records
          relating to that relationship.
        </li>
      </ul>

      <h3>From everyone</h3>
      <ul>
        <li>
          <strong>Technical data</strong>, a session cookie set when you sign
          in, basic log data (IP address, timestamps, request paths) kept for
          security and troubleshooting.
        </li>
      </ul>

      <h2>3. How we use your data, and our lawful basis</h2>
      <ul>
        <li>
          <strong>To provide the Service</strong>, serving your account,
          journey, documents, saved homes, and (for partners) your portfolio.
          Lawful basis: performance of our contract with you.
        </li>
        <li>
          <strong>To assess your application and support your journey to
          homeownership</strong>, reviewing uploaded documents, assessing
          affordability, matching you with a home, and progressing you through
          each stage. Lawful basis: performance of our contract with you, and in
          some cases our legitimate interests in operating the Service.
        </li>
        <li>
          <strong>To authenticate you</strong>, signing you in, resetting your
          password, verifying magic links. Lawful basis: performance of our
          contract.
        </li>
        <li>
          <strong>To communicate with you</strong>, service messages, journey
          updates, viewing confirmations, document reminders. For marketing
          emails (such as our newsletter) you can opt in or out at any time from
          your Account page. Lawful basis: performance of our contract for
          service messages; consent for marketing.
        </li>
        <li>
          <strong>To keep the Service secure, debug issues and meet our legal
          obligations.</strong> Lawful basis: our legitimate interests, and
          legal obligation where applicable.
        </li>
      </ul>

      <h2>4. Who we share your data with</h2>
      <p>
        We share your data with the following processors, who act on our
        instructions and under written data-processing terms:
      </p>
      <ul>
        <li>
          <strong>Supabase</strong>, managed database, authentication, and file
          storage.
        </li>
        <li>
          <strong>Vercel</strong>, application hosting and edge network.
        </li>
        <li>
          <strong>HubSpot</strong>, our CRM, used to coordinate your
          application and journey with the Homely team.
        </li>
      </ul>
      <p>
        We may also share documents and application data with professional
        advisers and lenders where you have asked us to, or where it is
        necessary to progress your application.
      </p>
      <p>
        We do not sell your personal data. We will share data with public
        authorities where we are legally required to do so.
      </p>

      <h2>5. International transfers</h2>
      <p>
        Our processors may store or process your data outside the European
        Economic Area. Where they do, we rely on Standard Contractual Clauses
        and the additional safeguards offered by those providers.
      </p>

      <h2>6. How long we keep your data</h2>
      <p>
        We keep your account and application data while you are using the
        Service, and for a reasonable period afterwards to meet our regulatory,
        tax and legal retention obligations. We retain, cleanse and delete data
        in line with our data retention policy:
      </p>
      <table>
        <thead>
          <tr>
            <th>Document type</th>
            <th>Retention period</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Risk assessments</td>
            <td>3 years from last review date</td>
          </tr>
          <tr>
            <td>Documents of external origin</td>
            <td>6 years</td>
          </tr>
          <tr>
            <td>Emails and other electronic information (relevant client / third-party data)</td>
            <td>6 years</td>
          </tr>
          <tr>
            <td>Property documents such as leases and lease termination agreements</td>
            <td>6 years after lease termination</td>
          </tr>
          <tr>
            <td>Client / third-party feedback and complaints</td>
            <td>7 years</td>
          </tr>
          <tr>
            <td>Invoices</td>
            <td>7 years</td>
          </tr>
          <tr>
            <td>Client project related records</td>
            <td>15 years</td>
          </tr>
        </tbody>
      </table>
      <p>
        Partner records are kept for the life of the partner relationship and a
        reasonable period afterwards. Unless the circumstances otherwise require
        (for example legal or regulatory requirements, or an ongoing contractual
        dispute), your personal data will be deleted at the end of the relevant
        retention period.
      </p>
      <p>
        You can request deletion of your account and personal data at any time
        (see &quot;Your rights&quot; below). Some information may need to be
        retained to meet our legal obligations.
      </p>

      <h2>7. Your rights under Irish and EU data protection law</h2>
      <p>You have the right to:</p>
      <ul>
        <li>Access the personal data we hold about you.</li>
        <li>Have inaccurate personal data corrected.</li>
        <li>Have your personal data erased (subject to our legal obligations).</li>
        <li>Restrict or object to how we process your data.</li>
        <li>Receive a copy of your data in a portable format.</li>
        <li>Withdraw any consent you have given, at any time.</li>
      </ul>
      <p>
        To exercise any of these rights, email{" "}
        <a href="mailto:info@ownhomely.com">info@ownhomely.com</a>. You also
        have the right to lodge a complaint with the Data Protection
        Commission (<a href="https://www.dataprotection.ie">www.dataprotection.ie</a>)
        if you believe we have handled your data unlawfully.
      </p>

      <h2>8. Cookies</h2>
      <p>
        The Service uses only strictly necessary first-party cookies to keep you
        signed in. We do not use advertising cookies, cross-site tracking or
        third-party analytics inside the account. For details of the cookies
        used on the main Homely marketing site, see the cookie banner at{" "}
        <a href="https://ownhomely.com">ownhomely.com</a>.
      </p>

      <h2>9. Changes to this policy</h2>
      <p>
        We may update this policy from time to time. We will post the updated
        version here and change the &quot;Last updated&quot; date. For material
        changes we will contact you by email.
      </p>

      <h2>10. Contact us</h2>
      <p>
        Questions about this policy, or about how we handle your data? Email{" "}
        <a href="mailto:info@ownhomely.com">info@ownhomely.com</a> or write to
        us at Homely Technologies Limited, 33 Dawson Street, Dublin 2, D02 V974,
        Ireland.
      </p>
    </LegalPage>
  );
}
