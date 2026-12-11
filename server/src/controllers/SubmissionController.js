class SubmissionController {
    constructor(submissionService) {
        this.submissionService = submissionService;
    }

    getAll = async (req, res) => {
        try {
            const submissions = await this.submissionService.getAllSubmissions();
            res.json(submissions);
        } catch (err) {
            res.status(err.statusCode || 500).json({ error: err.message });
        }
    };

    create = async (req, res) => {
        try {
            const created = await this.submissionService.createSubmission(req.body);
            res.status(201).json(created);
        } catch (err) {
            res.status(err.statusCode || 500).json({ error: err.message });
        }
    };

    update = async (req, res) => {
        try {
            const updated = await this.submissionService.updateSubmission(req.params.id, req.body);
            res.json(updated);
        } catch (err) {
            res.status(err.statusCode || 500).json({ error: err.message });
        }
    };
}

module.exports = SubmissionController;
