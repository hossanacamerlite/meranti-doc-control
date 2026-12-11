class SubmissionService {
    constructor(prisma) {
        this.prisma = prisma;
    }

    validateApprovalForSend(status, revision) {
        if (status === 'Sent' && !revision.isApprovedForIssue) {
            const err = new Error(
                `Blocked: Revision ${revision.revisionCode} is an unapproved draft and cannot be marked as Sent.`
            );
            err.statusCode = 400;
            throw err;
        }
    }

    async getAllSubmissions() {
        return this.prisma.submission.findMany({
            include: {
                revision: {
                    include: {
                        document: {
                            include: { project: true },
                        },
                    },
                },
            },
            orderBy: { id: 'asc' },
        });
    }

    async createSubmission(data) {
        const { revisionId, recipient, channel, status, followUpDate, owner, evidenceRef, notes } = data;

        const revision = await this.prisma.revision.findUnique({
            where: { id: Number(revisionId) },
        });
        if (!revision) {
            const err = new Error('Revision not found.');
            err.statusCode = 404;
            throw err;
        }

        this.validateApprovalForSend(status, revision);

        return this.prisma.submission.create({
            data: {
                revisionId: Number(revisionId),
                recipient,
                channel,
                status: status || 'Draft',
                sentDate: status === 'Sent' ? new Date() : null,
                followUpDate: followUpDate ? new Date(followUpDate) : null,
                owner,
                evidenceRef,
                notes,
            },
            include: { revision: { include: { document: { include: { project: true } } } } },
        });
    }

    async updateSubmission(id, data) {
        const { status, notes, followUpDate, evidenceRef } = data;

        const existing = await this.prisma.submission.findUnique({
            where: { id: Number(id) },
            include: { revision: true },
        });
        if (!existing) {
            const err = new Error('Submission not found.');
            err.statusCode = 404;
            throw err;
        }

        this.validateApprovalForSend(status, existing.revision);

        return this.prisma.submission.update({
            where: { id: Number(id) },
            data: {
                ...(status && { status }),
                ...(status === 'Sent' && !existing.sentDate ? { sentDate: new Date() } : {}),
                ...(notes !== undefined && { notes }),
                ...(followUpDate !== undefined && { followUpDate: followUpDate ? new Date(followUpDate) : null }),
                ...(evidenceRef !== undefined && { evidenceRef }),
            },
            include: { revision: { include: { document: { include: { project: true } } } } },
        });
    }
}

module.exports = SubmissionService;
