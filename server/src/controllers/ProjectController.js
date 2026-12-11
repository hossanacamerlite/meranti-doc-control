class ProjectController {
    constructor(projectService) {
        this.projectService = projectService;
    }

    getAll = async (req, res) => {
        try {
            const projects = await this.projectService.getAllProjects();
            res.json(projects);
        } catch (err) {
            res.status(err.statusCode || 500).json({ error: err.message });
        }
    };

    uploadRevision = async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({ error: 'Please attach a PDF file.' });
            }
            const filePath = `uploads/${req.file.filename}`;
            const revision = await this.projectService.uploadRevision({
                ...req.body,
                filePath,
            });
            res.status(201).json(revision);
        } catch (err) {
            res.status(err.statusCode || 500).json({ error: err.message });
        }
    };

    toggleApproval = async (req, res) => {
        try {
            const updated = await this.projectService.toggleRevisionApproval(
                req.params.id,
                req.body.isApprovedForIssue
            );
            res.json(updated);
        } catch (err) {
            res.status(err.statusCode || 500).json({ error: err.message });
        }
    };
}

module.exports = ProjectController;
