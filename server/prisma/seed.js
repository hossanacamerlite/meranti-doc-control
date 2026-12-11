require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');

const adapter = new PrismaMariaDb(process.env.DATABASE_URL);
const prisma = new PrismaClient({ adapter });


async function main() {
    // 1. Projects
    const p2607 = await prisma.project.upsert({
        where: { code: 'P2607' },
        update: {},
        create: { code: 'P2607', clientName: 'Rimba Construction' },
    });

    const p2611 = await prisma.project.upsert({
        where: { code: 'P2611' },
        update: {},
        create: { code: 'P2611', clientName: 'Sentosa Property' },
    });

    // 2. Documents & Revisions helper
    async function ensureRevision(projectId, documentRef, title, revisionCode, isApprovedForIssue, filePath = null) {
        const doc = await prisma.document.upsert({
            where: { documentRef },
            update: {},
            create: { documentRef, title, projectId },
        });

        return prisma.revision.upsert({
            where: { documentId_revisionCode: { documentId: doc.id, revisionCode } },
            update: {},
            create: {
                documentId: doc.id,
                revisionCode,
                isApprovedForIssue,
                filePath,
            },
        });
    }

    const revC101B = await ensureRevision(p2607.id, 'P2607-C-101', 'Drainage layout', 'B', true, 'sample-documents/P2607-C-101_RevB.pdf');
    const revC101C = await ensureRevision(p2607.id, 'P2607-C-101', 'Drainage layout', 'C', false, 'sample-documents/P2607-C-101_RevC_DRAFT.pdf');
    const revS201_02 = await ensureRevision(p2611.id, 'P2611-S-201', 'Foundation drawing', '02', true, 'sample-documents/P2611-S-201_Rev02.pdf');
    const revCAL007A = await ensureRevision(p2611.id, 'P2611-CAL-007', 'Calculation note', 'A', true);
    const revC102A = await ensureRevision(p2607.id, 'P2607-C-102', 'Manhole details', 'A', true);
    const revS202_1 = await ensureRevision(p2611.id, 'P2611-S-202', 'Column schedule', '1', true);
    const revS202_2 = await ensureRevision(p2611.id, 'P2611-S-202', 'Column schedule', '2', false);
    const revRPT003_0 = await ensureRevision(p2607.id, 'P2607-RPT-003', 'Site report', '0', true);
    const revS203A = await ensureRevision(p2611.id, 'P2611-S-203', 'Beam details', 'A', true);
    const revC103A = await ensureRevision(p2607.id, 'P2607-C-103', 'Road crossing detail', 'A', true);

    // 3. Submissions (clear & re-seed for idempotency)
    await prisma.submission.deleteMany();

    const d = (str) => (str ? new Date(`${str}T00:00:00Z`) : null);

    await prisma.submission.createMany({
        data: [
            { rowRef: 'R01', revisionId: revC101B.id, recipient: 'Rimba Construction', sentDate: d('2026-11-16'), channel: 'Email', status: 'Sent', followUpDate: d('2026-11-20'), owner: 'Aina', evidenceRef: 'E01' },
            { rowRef: 'R02', revisionId: revC101B.id, recipient: 'Rimba Construction', sentDate: d('2026-11-16'), channel: 'Email', status: 'Approved', owner: 'Daniel', evidenceRef: 'E02', notes: 'Received reply' },
            { rowRef: 'R03', revisionId: revC101C.id, channel: 'Shared folder', status: 'Ready', owner: 'Mei', evidenceRef: 'E03', notes: 'Latest file in folder (Draft - hold issue)' },
            { rowRef: 'R04', revisionId: revS201_02.id, recipient: 'Sentosa Property', sentDate: d('2026-11-20'), channel: 'Email', status: 'Approved', owner: 'Aina', evidenceRef: 'E05; E06', notes: 'Submission 018' },
            { rowRef: 'R05', revisionId: revCAL007A.id, recipient: 'Sentosa Property', sentDate: d('2026-11-20'), channel: 'Email', status: 'Approved', owner: 'Aina', evidenceRef: 'E05; E06', notes: 'Submission 018 copied status' },
            { rowRef: 'R06', revisionId: revC102A.id, recipient: 'Rimba Construction', sentDate: d('2026-11-09'), channel: 'WhatsApp', status: 'Sent', followUpDate: d('2026-11-16'), owner: 'Daniel', notes: 'Screenshot on phone' },
            { rowRef: 'R07', revisionId: revC102A.id, recipient: 'Rimba Construction', sentDate: d('2026-11-17'), channel: 'Email', status: 'Resent', followUpDate: d('2026-11-24'), owner: 'Aina', notes: 'Follow-up or separate issue?' },
            { rowRef: 'R08', revisionId: revS202_1.id, recipient: 'Sentosa Property', sentDate: d('2026-11-12'), channel: 'Email', status: 'Comments received', followUpDate: d('2026-11-19'), owner: 'Mei', notes: 'Revise sizes at grid B' },
            { rowRef: 'R09', revisionId: revS202_2.id, recipient: 'Sentosa Property', channel: 'Email', status: 'Draft', owner: 'Mei', notes: 'Not issued' },
            { rowRef: 'R10', revisionId: revRPT003_0.id, recipient: 'Rimba Construction', sentDate: d('2026-11-21'), channel: 'Email', status: 'Sent', owner: 'Engineer', notes: 'Engineer sent directly' },
            { rowRef: 'R11', revisionId: revS203A.id, recipient: 'Sentosa Property', sentDate: d('2026-11-18'), channel: 'Email', status: 'Rejected', followUpDate: d('2026-11-25'), owner: 'Mei', notes: 'Client requested clarification' },
            { rowRef: 'R12', revisionId: revC103A.id, recipient: 'Rimba Construction', sentDate: d('2026-11-13'), channel: 'Email', status: 'Closed', owner: 'Aina', notes: 'No supporting reply in export' },
        ],
    });

    console.log('Seeded Meranti Document Control data successfully.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
