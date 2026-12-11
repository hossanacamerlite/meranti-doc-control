require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');

class Database {
    constructor() {
        if (!Database.instance) {
            const adapter = new PrismaMariaDb(process.env.DATABASE_URL);
            this.prisma = new PrismaClient({ adapter });
            Database.instance = this;
        }
        return Database.instance;
    }

    getClient() {
        return this.prisma;
    }
}

module.exports = new Database().getClient();
