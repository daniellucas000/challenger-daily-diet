import { type FastifyInstance } from "fastify";
import { z } from "zod";
import { randomUUID } from 'node:crypto'
import { knex } from "../database.js";

export async function usersRoutes(app: FastifyInstance) {
    app.post('/', async (request, response) => {
        const createUsersBodySchema = z.object({
            name: z.string(),
            email: z.string()
        })

        const { name, email } = createUsersBodySchema.parse(request.body)

        let sessionId = request.cookies.sessionId

        if(!sessionId) {
            sessionId = randomUUID()

            response.cookie('sessionId', sessionId, {
                path: '/',
                maxAge: 60 * 60 * 60 * 24 * 7, // 7 days
            })
        }

        const userEmail = await knex('users').where('email', email).first()

        if(userEmail) {
            return response.status(400).send({message: 'User already exists'})
        }

        await knex('users').insert({
            id: randomUUID(),
            name,
            email,
            session_id: sessionId
        })

        return response.status(201).send()
    })
}