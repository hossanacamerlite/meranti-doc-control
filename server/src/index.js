const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const prisma = require('./config/database');
const ProjectService = require('./services/ProjectService');
const SubmissionService = require('./services/SubmissionService');
const ProjectController = require('./controllers/ProjectController');
const SubmissionController = require('./controllers/SubmissionController');

class App {
    constructor() {
        this.app = express();
        this.port = process.env.PORT || 5000;
        this.upload = this.configureUpload();

        this.setupMiddleware();
        this.setupRoutes();
    }

    configureUpload() {
        const storage = multer.diskStorage({
            destination: (req, file, cb) => {
                cb(null, path.join(__dirname, '../uploads'));
            },
            filename: (req, file, cb) => {
                const safeName = file.originalname.replace(/\s+/g, '_');
                cb(null, `${Date.now()}-${safeName}`);
            },
        });
        return multer({ storage });
    }

    setupMiddleware() {
        this.app.use(cors());
        this.app.use(express.json());
        this.app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
    }

    setupRoutes() {
        const projectController = new ProjectController(new ProjectService(prisma));
        const submissionController = new SubmissionController(new SubmissionService(prisma));

        this.app.get('/api/health', (req, res) => {
            res.json({ ok: true, message: 'Meranti Doc Control OOP API is running' });
        });

        // Project & Revision routes
        this.app.get('/api/projects', projectController.getAll);
        this.app.post('/api/revisions/upload', this.upload.single('file'), projectController.uploadRevision);
        this.app.patch('/api/revisions/:id/approval', projectController.toggleApproval);

        // Submission routes
        this.app.get('/api/submissions', submissionController.getAll);
        this.app.post('/api/submissions', submissionController.create);
        this.app.patch('/api/submissions/:id', submissionController.update);
    }

    setupMiddleware() {
        this.app.use(cors());
        this.app.use(express.json());
        this.app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
        this.app.use('/sample-data', express.static(path.join(__dirname, '../../sample_documents')));
    }


    start() {
        this.app.listen(this.port, () => {
            console.log(`Server running on http://localhost:${this.port}`);
        });
    }
}

const server = new App();
server.start();
