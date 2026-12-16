import React from "react";
import Link from "next/link";
import CtaFooter from "@/components/landing/CtaFooter";

const UPDATED = "9 December 2026";
const EMAIL = "support@centerforgovernance.org";

function LegalPage({ title, sections }) {
  return (
    <div className="bg-white font-landing">
      <header className="mx-auto flex max-w-7xl items-center px-5 py-4 md:px-8">
        <Link href="/" aria-label="Africa Civic Commons home">
          <img
            loading="lazy"
            decoding="async"
            src="/media/logo-wide.png"
            alt="Africa Civic Commons"
            width={1024}
            height={495}
            className="h-14 w-32 object-contain brightness-0"
          />
        </Link>
      </header>
      <main className="mx-auto max-w-3xl px-5 pt-12 md:px-8 md:pt-20">
        <h1 className="section-heading text-ink">{title}</h1>
        <p className="mt-4 text-sm text-steel-muted">Last updated {UPDATED}</p>
        {sections.map(([heading, ...paragraphs]) => (
          <section key={heading} className="mt-10">
            <h2 className="text-xl font-semibold text-ink">{heading}</h2>
            {paragraphs.map((p) => (
              <p key={p} className="mt-3 text-base leading-7 text-steel">
                {p}
              </p>
            ))}
          </section>
        ))}
        <p className="mt-10 text-base leading-7 text-steel">
          Questions? Email{" "}
          <a href={`mailto:${EMAIL}`} className="text-forest underline underline-offset-2">
            {EMAIL}
          </a>
          .
        </p>
      </main>
      <CtaFooter />
    </div>
  );
}

export function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      sections={[
        [
          "Agreement",
          "These terms govern your use of Africa Civic Commons, including its website, courses, quizzes and certificates. By creating an account or using the platform you agree to them. If you do not agree, do not use the platform.",
        ],
        [
          "Your account",
          "You must give accurate information when you sign up and keep your sign-in details secure. You are responsible for activity on your account. Tell us promptly if you think someone else has accessed it.",
        ],
        [
          "Using the courses",
          "Courses are provided for personal, non-commercial learning. You may not copy, resell or redistribute course materials except where a course states that its materials are openly licensed.",
          "Quiz answers must be your own work. Certificates reflect the results recorded on your account, and we may revoke a certificate obtained dishonestly.",
        ],
        [
          "Content you submit",
          "You keep ownership of anything you submit, such as quiz answers or course content you author. You give us a licence to store, process and display it as needed to run the platform. Free-text answers may be graded with the help of automated tools.",
        ],
        [
          "Acceptable use",
          "Do not misuse the platform: no attempts to break or overload it, access other people's accounts or data, upload unlawful or harmful material, or harass other learners.",
        ],
        [
          "Educational content only",
          "Course material is for general civic education and is not legal, financial or professional advice. We work to keep it accurate but make no guarantee that it is complete or current.",
        ],
        [
          "Availability and liability",
          "The platform is provided as is. We may change, suspend or discontinue any part of it. To the extent the law allows, we are not liable for indirect or consequential losses arising from your use of it.",
        ],
        [
          "Ending your use",
          "You can stop using the platform at any time and ask us to delete your account. We may suspend or close accounts that break these terms.",
        ],
        [
          "Changes",
          "We may update these terms. When we make material changes we will update the date above, and continued use after that means you accept the new terms.",
        ],
      ]}
    />
  );
}

export function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      sections={[
        [
          "Overview",
          "This policy explains what personal information Africa Civic Commons collects, why, and the choices you have. We collect only what we need to run the platform.",
        ],
        [
          "What we collect",
          "Account details: your name, email address and sign-in information when you create an account.",
          "Learning activity: courses you enrol in, lessons completed, quiz answers and scores, and certificates issued.",
          "Course discussions: posts and replies you write in a course discussion, which other learners enrolled in that course and its moderators can read, and any reports you make about a post.",
          "Messages: what you send through the contact form, and your email address if you subscribe to updates.",
          "Technical data: basic logs such as IP address and browser type, used to keep the service secure and working.",
        ],
        [
          "How we use it",
          "To provide your account and courses, track progress, grade quizzes and issue certificates; to reply to messages and send updates you asked for; and to keep the platform secure and improve it. We do not sell your personal information.",
        ],
        [
          "Service providers",
          "We rely on trusted providers to run the platform: authentication (Clerk), file storage and hosting, email delivery, and an AI service (Anthropic) that helps grade free-text quiz answers. They process data only on our behalf and under their own security commitments.",
        ],
        [
          "Public certificates",
          "Certificates can be verified by anyone who has the certificate ID. Verification shows the learner's name, the course and the date issued.",
        ],
        [
          "Retention",
          "We keep account and learning records while your account is active. If you ask us to delete your account we remove your personal information, except where we must keep it to meet legal obligations. Messages sent through the contact form are deleted after 12 months.",
        ],
        [
          "Your rights",
          "You can ask to access, correct or delete your personal information, or object to how we use it, by emailing us. You can unsubscribe from updates at any time. These rights apply under data protection laws such as Ghana's Data Protection Act, 2012 (Act 843).",
        ],
        [
          "Cookies",
          "We use cookies needed for sign-in and to keep your session secure. We do not use advertising cookies.",
        ],
        [
          "Changes",
          "We may update this policy. When we make material changes we will update the date above.",
        ],
      ]}
    />
  );
}
