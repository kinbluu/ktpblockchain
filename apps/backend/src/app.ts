import { Hyper, ok, route } from "@hyper/core"
import { log } from "@hyper/log"

const status = route.get("/health").handle(() => ok({ ok: true }))
const listUsers = route.get("/users").handle(() => ok([{ id: "u1", name: "Ada" }]))
const getUser = route
  .get("/users/:id")
  .handle(({ params }) => ok({ id: params.id, name: "Ada" }))

export default new Hyper()
  .use(log({ service: "backend" }))
  .use([status, listUsers, getUser])
