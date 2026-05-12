
import express from "express";
import mysql from "mysql2/promise";

const app = new express();

app.use(express.text());
app.use(express.static("public", {index:"index.html"}));

const connection = await mysql.createConnection({
    host: "localhost",
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: "term_project",
})

const queryAllPlayers = "select id, name from player;";

const queryAllRoles = "select id, name from role;";

const queryAllGames = "select id, name from game;";

const queryPlayer = `
select avg(sample.is_winner) as win_rate,
avg(sample.ranking)   as avg_rank,
avg(sample.score)     as avg_score,
count(*)              as games,
sum(sample.is_winner) as wins,
avg(sample.game_size) as avg_game_size
from (select *
    from (select *,
        count(*) over (
            partition by filtered_p.session_id
        ) as game_size,
        percent_rank() over (
            partition by filtered_p.session_id
            order by filtered_p.score asc
        ) as ranking
        from (select *
            from participation as p
            join session as s
            on p.session_id = s.id
            where s.game_id = ?
        ) as filtered_p
    ) as ranked_p
    where ranked_p.player_id = ?
) as sample;`;

const queryRole = `
select avg(sample.is_winner) as win_rate,
avg(sample.ranking)   as avg_rank,
avg(sample.score)     as avg_score,
count(*)              as games,
sum(sample.is_winner) as wins,
avg(sample.game_size) as avg_game_size
from (select hr.role_id, rp.is_winner, rp.ranking, rp.score, rp.session_id, rp.player_id, rp.game_size
    from (select *,
        count(*) over (
            partition by session_id
        ) as game_size,
        percent_rank() over (
            partition by session_id
            order by score asc
        ) as ranking
        from participation
    ) as rp
    join has_role as hr
    on hr.session_id = rp.session_id
    and hr.player_id = rp.player_id
    where hr.role_id = ?
) as sample;`

const queryPlayerAsRole = `
    select r.name             as role,
        r.id                  as role_id,
        avg(sample.is_winner) as win_rate,
        avg(sample.ranking)   as avg_rank,
        avg(sample.score)     as avg_score,
        count(*)              as games,
        sum(sample.is_winner) as wins
    from (select *
        from (select *,
            percent_rank() over (
                partition by filtered_p.session_id
                order by filtered_p.score asc
            ) as ranking
            from (select *
                from participation as p
                join session as s
                on p.session_id = s.id
                where s.game_id = ?
            ) as filtered_p
        ) as ranked_p
        where ranked_p.player_id = ?
    ) as sample
    join has_role as hr
    on sample.session_id = hr.session_id
    and sample.player_id = hr.player_id
    join role as r
    on hr.role_id = r.id
    where r.group_id = ?
    group by role_id;`;

const queryPlayerWithPlayer = `
    select pl.name            as player,
        p.player_id           as player_id,
        avg(sample.is_winner) as win_rate,
        avg(sample.ranking)   as avg_rank,
        avg(sample.score)     as avg_score,
        count(*)              as games,
        sum(sample.is_winner) as wins
    from (select *
        from (select *,
            percent_rank() over (
                partition by filtered_p.session_id
                order by filtered_p.score asc
            ) as ranking
            from (select *
                from participation as p
                join session as s
                on p.session_id = s.id
                where s.game_id = ?
            ) as filtered_p
        ) as ranked_p
        where ranked_p.player_id = ?
    ) as sample
    join participation as p
    on p.session_id = sample.session_id
    and p.player_id != sample.player_id
    join player as pl
    on p.player_id = pl.id
    group by player_id;`;

const queryPlayerWithRole = `
    select r.name             as role,
        r.id                  as role_id,
        avg(sample.is_winner) as win_rate,
        avg(sample.ranking)   as avg_rank,
        avg(sample.score)     as avg_score,
        count(*)              as games,
        sum(sample.is_winner) as wins
    from (select *
        from (select *,
            percent_rank() over (
                partition by filtered_p.session_id
                order by filtered_p.score asc
            ) as ranking
            from (select *
                from participation as p
                join session as s
                on p.session_id = s.id
                where s.game_id = ?
            ) as filtered_p
        ) as ranked_p
        where ranked_p.player_id = ?
    ) as sample
    join participation as p
    on p.session_id = sample.session_id
    and p.player_id != sample.player_id
    join has_role as hr
    on p.session_id = hr.session_id
    and p.player_id = hr.player_id
    join role as r
    on hr.role_id = r.id
    where r.group_id = ?
    group by role_id;`;

const queryRoleAsPlayer = `
    select pl.name            as player,
        sample.player_id      as player_id,
        avg(sample.is_winner) as win_rate,
        avg(sample.ranking)   as avg_rank,
        avg(sample.score)     as avg_score,
        count(*)              as games,
        sum(sample.is_winner) as wins
    from (select hr.role_id, rp.is_winner, rp.ranking, rp.score, rp.session_id, rp.player_id
        from (select *,
            percent_rank() over (
                partition by fp.session_id
                order by fp.score asc
            ) as ranking
            from (select *
                from participation as p
                join session as s
                on p.session_id = s.id
                where s.game_id = ?
            ) as fp
        ) as rp
        join has_role as hr
        on hr.session_id = rp.session_id
        and hr.player_id = rp.player_id
        where hr.role_id = ?
    ) as sample
    join player as pl
    on sample.player_id = pl.id
    group by player_id;`;

const queryRoleWithPlayer = `
    select pl.name            as player,
        p.player_id           as player_id,
        avg(sample.is_winner) as win_rate,
        avg(sample.ranking)   as avg_rank,
        avg(sample.score)     as avg_score,
        count(*)              as games,
        sum(sample.is_winner) as wins
    from (select hr.role_id, rp.is_winner, rp.ranking, rp.score, rp.session_id, rp.player_id
        from (select *,
            percent_rank() over (
                partition by fp.session_id
                order by fp.score asc
            ) as ranking
            from (select *
                from participation as p
                join session as s
                on p.session_id = s.id
                where s.game_id = ?
            ) as fp
        ) as rp
        join has_role as hr
        on hr.session_id = rp.session_id
        and hr.player_id = rp.player_id
        where hr.role_id = ?
    ) as sample
    join participation as p
    on p.session_id = sample.session_id
    and p.player_id != sample.player_id
    join player as pl
    on p.player_id = pl.id
    group by player_id;`

const queryRoleWithRole = `
    select r.name             as role,
        hr.role_id            as role_id,
        avg(sample.is_winner) as win_rate,
        avg(sample.ranking)   as avg_rank,
        avg(sample.score)     as avg_score,
        count(*)              as games,
        sum(sample.is_winner) as wins
    from (select hr.role_id, rp.is_winner, rp.ranking, rp.score, rp.session_id, rp.player_id
        from (select *,
            percent_rank() over (
                partition by fp.session_id
                order by fp.score asc
            ) as ranking
            from (select *
                from participation as p
                join session as s
                on p.session_id = s.id
                where s.game_id = ?
            ) as fp
        ) as rp
        join has_role as hr
        on hr.session_id = rp.session_id
        and hr.player_id = rp.player_id
        where hr.role_id = ?
    ) as sample
    join participation as p
    on p.session_id = sample.session_id
    and p.player_id != sample.player_id
    join has_role as hr
    on p.session_id = hr.session_id
    and p.player_id = hr.player_id
    join role as r
    on hr.role_id = r.id
    where r.group_id = ?
    group by role_id;`;

const isDefined = (value) => (
    value !== undefined && value !== null && typeof(value) !== 'undefined'
);

const isNonEmptyString = (value) => (
    isDefined(value) && typeof(value) === "string" && value.length > 0
)

/**
 * Retrieves a list of all players
  */
app.get("/players", async (request, response) => {
    try {
        const [results] = await connection.execute(
            queryAllPlayers
        );

        response.send({
            "status": "success",
            "results": results
        }).status(200);
    } catch {
        response.send({
            "status": "error",
            "message": "Unknown error while querying database"
        }).status(200);
    }
});

/**
 * Retrieves a list of all roles
 */
app.get("/roles", async (request, response) => {
    try {
        const [results] = await connection.execute(
            queryAllRoles
        );

        response.send({
            "status": "success",
            "results": results
        }).status(200);
    } catch {
        response.send({
            "status": "error",
            "message": "Unknown error while querying database"
        }).status(200);
    }
});

/**
 * Retrieves a list of all games
 */
app.get("/games", async (request, response) => {
    try {
        const [results] = await connection.execute(
            queryAllGames
        );

        response.send({
            "status": "success",
            "results": results
        }).status(200);
    } catch {
        response.send({
            "status": "error",
            "message": "Unknown error while querying database"
        }).status(200);
    }
});

/**
 * Retrieves the stats of a player for a specific game
 * params: player (id), game (id)
 */
app.get("/player", async (request, response) => {
    if (isNonEmptyString(request.query.game) && isNonEmptyString(request.query.player)) {
        try {
            const [results] = await connection.execute(
                queryPlayer,
                [request.query.game, request.query.player]
            );

            response.send({
                "status": "success",
                "results": results
            }).status(200);
        } catch {
            response.send({
                "status": "error",
                "message": "Unknown error while querying database"
            }).status(200);
        }
    } else {
        response.send({
            "status": "error",
            "message": "Missing parameters"
        }).status(200);
    }
});

/**
 * Retrieves the stats of a specified role
 * params: role (id)
 */
app.get("/role", async (request, response) => {
    if (isNonEmptyString(request.query.role)) {
        try {
            const [results] = await connection.execute(
                queryRole,
                [request.query.role]
            );

            response.send({
                "status": "success",
                "results": results
            }).status(200);
        } catch {
            response.send({
                "status": "error",
                "message": "Unknown error while querying database"
            }).status(200);
        }
    } else {
        response.send({
            "status": "error",
            "message": "Missing parameters"
        }).status(200);
    }
});

/**
 * Retrieves a players average stats when playing as each role (from a specific group)
 * params: player (id), group (id), game (id)
 */
app.get("/playerAsRole", async (request, response) => {
    if (isNonEmptyString(request.query.game) && isNonEmptyString(request.query.player) && isNonEmptyString(request.query.group)) {
        try {
            const [results] = await connection.execute(
                queryPlayerAsRole,
                [request.query.game, request.query.player, request.query.group]
            );

            response.send({
                "status": "success",
                "results": results
            }).status(200);
        } catch {
            response.send({
                "status": "error",
                "message": "Unknown error while querying database"
            }).status(200);
        }
    } else {
        response.send({
            "status": "error",
            "message": "Missing parameters"
        }).status(200);
    }
});

/**
 * Retrieves a players average stats when playing against each role (from a specific group)
 * params: player (id), group (id), game (id)
 */
app.get("/playerWithRole", async (request, response) => {
    if (isNonEmptyString(request.query.game) && isNonEmptyString(request.query.player) && isNonEmptyString(request.query.group)) {
        try {
            const [results] = await connection.execute(
                queryPlayerWithRole,
                [request.query.game, request.query.player, request.query.group]
            );

            response.send({
                "status": "success",
                "results": results
            }).status(200);
        } catch {
            response.send({
                "status": "error",
                "message": "Unknown error while querying database"
            }).status(200);
        }
    } else {
        response.send({
            "status": "error",
            "message": "Missing parameters"
        }).status(200);
    }
});

/**
 * Retrieves a player's average stats when playing against each other player
 * params: player (id), game (id)
 */
app.get("/playerWithPlayer", async (request, response) => {
    if (isNonEmptyString(request.query.game) && isNonEmptyString(request.query.player)) {
        try {
            const [results] = await connection.execute(
                queryPlayerWithPlayer,
                [request.query.game, request.query.player]
            );

            response.send({
                "status": "success",
                "results": results
            }).status(200);
        } catch {
            response.send({
                "status": "error",
                "message": "Unknown error while querying database"
            }).status(200);
        }
    } else {
        response.send({
            "status": "error",
            "message": "Missing parameters"
        }).status(200);
    }
});

/**
 * Retrieves a role's average stats when played by each player
 * params: role (id), game (id)
 */
app.get("/roleAsPlayer", async (request, response) => {
    if (isNonEmptyString(request.query.game) && isNonEmptyString(request.query.role)) {
        try {
            const [results] = await connection.execute(
                queryRoleAsPlayer,
                [request.query.game, request.query.role]
            );

            response.send({
                "status": "success",
                "results": results
            }).status(200);
        } catch {
            response.send({
                "status": "error",
                "message": "Unknown error while querying database"
            }).status(200);
        }
    } else {
        response.send({
            "status": "error",
            "message": "Missing parameters"
        }).status(200);
    }
});

/**
 * Retrieves a role's average stats when played against each player
 * params: role (id), game (id)
 */
app.get("/roleWithPlayer", async (request, response) => {
    if (isNonEmptyString(request.query.game) && isNonEmptyString(request.query.role)) {
        try {
            const [results] = await connection.execute(
                queryRoleWithPlayer,
                [request.query.game, request.query.role]
            );

            response.send({
                "status": "success",
                "results": results
            }).status(200);
        } catch {
            response.send({
                "status": "error",
                "message": "Unknown error while querying database"
            }).status(200);
        }
    } else {
        response.send({
            "status": "error",
            "message": "Missing parameters"
        }).status(200);
    }
});

/**
 * Retrieves a role's average stats when played by each role of a specific group
 * params: role (id), group (id), game (id)
 */
app.get("/roleWithRole", async (request, response) => {
    if (isNonEmptyString(request.query.game) && isNonEmptyString(request.query.role) && isNonEmptyString(request.query.group)) {
        try {
            const [results] = await connection.execute(
                queryRoleWithRole,
                [request.query.game, request.query.role, request.query.group]
            );

            response.send({
                "status": "success",
                "results": results
            }).status(200);
        } catch {
            response.send({
                "status": "error",
                "message": "Unknown error while querying database"
            }).status(200);
        }
    } else {
        response.send({
            "status": "error",
            "message": "Missing parameters"
        }).status(200);
    }
});

app.listen(3000, () => {
    console.log("listening on http://localhost:3000");
});