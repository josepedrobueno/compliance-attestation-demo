import Link from "next/link";
import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { listPrograms } from "@/lib/queries";
import { shareMetadata } from "@/lib/share";

export const metadata: Metadata = shareMetadata({
  title: "Programs — Northbridge Retail",
  description: "Three fictional compliance programs, each with its own sites in scope.",
  path: "/programs",
});

export default async function ProgramsPage() {
  await requireUser();
  const programs = listPrograms(getDb());

  return (
    <>
      <PageHeader
        kicker="Programs"
        title="Three compliance programs"
        lede="Each program has its own sites in scope. A site can be in one program and outside another."
      />
      <div className="cards">
        {programs.map((program) => (
          <Link key={program.id} href={`/programs/${program.slug}`} className="card" data-testid={`program-${program.slug}`}>
            <p className="kicker">Program</p>
            <h2>{program.name}</h2>
            <p>{program.summary}</p>
            <p className="count">
              {program.inScopeCount}
              <span className="muted" style={{ fontSize: "1rem" }}>
                {" "}
                of {program.siteCount} sites in scope
              </span>
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
