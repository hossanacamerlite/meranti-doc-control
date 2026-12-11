class ProjectService {
    constructor(prisma) {
        this.prisma = prisma;
    }

    async getAllProjects() {
        return this.prisma.project.findMany({
            include: {
                documents: {
                    include: { revisions: true },
                },
            },
            orderBy: { code: 'asc' },
        });
    }

    async uploadRevision({ documentId, revisionCode, isApprovedForIssue, filePath }) {
        const approved = isApprovedForIssue === 'true' || isApprovedForIssue === true;

        return this.prisma.revision.upsert({
            where: {
                documentId_revisionCode: {
                    documentId: Number(documentId),
                    revisionCode,
                },
            },
            update: { filePath, isApprovedForIssue: approved },
            create: {
                documentId: Number(documentId),
                revisionCode,
                isApprovedForIssue: approved,
                filePath,
            },
        });
    }

    async toggleRevisionApproval(revisionId, isApprovedForIssue) {
        return this.prisma.revision.update({
            where: { id: Number(revisionId) },
            data: { isApprovedForIssue: Boolean(isApprovedForIssue) },
        });
    }
}

module.exports = ProjectService;
