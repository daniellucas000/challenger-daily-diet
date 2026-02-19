import type { FastifyInstance } from "fastify";
import { randomUUID } from 'node:crypto'
import { knex } from "../database.js";
import { z } from "zod";

export async function mealsRoutes(app: FastifyInstance) {
    app.post('/', async (request, response) => {
        const createMealsBodySchema = z.object({
            name: z.string(),
            description: z.string(),
            date: z.coerce.date(),
            isOnDiet: z.boolean()
        })

        const { name, description, date, isOnDiet } = createMealsBodySchema.parse(request.body)

        const userId = request.cookies.sessionId

        await knex('meals').insert({
            id: randomUUID(),
            name,
            description,
            date,
            is_on_diet: isOnDiet,
            user_id: userId,
        }) 

        return response.status(201).send()
    })

    app.put('/', async (request, response) => {
        const createMealsBodySchema = z.object({
            name: z.string(),
            description: z.string(),
            date: z.coerce.date(),
            isOnDiet: z.boolean()
        })

        const { name, description, date, isOnDiet } = createMealsBodySchema.parse(request.body)

        await knex('meals').update({
            id: randomUUID(),
            name,
            description,
            date,
            isOnDiet: isOnDiet,
        }) 

        return response.status(201).send()
    })

    app.get('/', async (request, response) => {
        const meals = await knex('meals').select()

        if(!meals) {
            return response.status(404).send('Meals not found')
        }

        return { meals }
    })
    
    app.get('/:id', async (request) => {
        const getMealsParamsSchema = z.object({
            id: z.string().uuid()
        })

        const { id } = getMealsParamsSchema.parse(request.params)

        const meal = await knex('meals').where({ id }).first()

        return { meal }
    })

    app.delete('/:id', async (request, response) => {
        const getMealsParamsSchema = z.object({
            id: z.string().uuid()
        })

        const { id } = getMealsParamsSchema.parse(request.params)

        await knex('meals').where({ id }).delete()

        return response.status(201).send()
    })
}
