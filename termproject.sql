create database term_project;
use term_project;

create table player(
	id int auto_increment primary key,
    name varchar(40) not null
);

create table game(
	id int auto_increment primary key,
    name varchar(40) not null,
    has_score boolean default false,
    team_group_id int
);

create table role_group(
	id int auto_increment primary key,
    name varchar(40) not null,
    is_unique boolean default true
);

alter table role_group add column game_id int not null;
alter table role_group add constraint fk_game_id foreign key (game_id) references game(id) on update cascade on delete cascade;

alter table role_group add column allow_multiple_roles boolean default false;

create table role(
	id int auto_increment primary key,
    name varchar(40) not null,
    group_id int not null,
    foreign key (group_id) references role_group(id)
		on update cascade
        on delete cascade
);

alter table role add column max_per_game int default 1;

create table implied_role(
	initial_role_id int,
    implied_role_id int,
    primary key (initial_role_id, implied_role_id),
    foreign key (initial_role_id) references role(id)
		on update cascade
        on delete cascade,
	foreign key (implied_role_id) references role(id)
		on update cascade
        on delete cascade
);

create table session(
	id int auto_increment primary key,
    game_id int not null,
    session_date date,
    winning_team_id int,
    foreign key (game_id) references game(id)
		on update cascade
        on delete cascade,
	foreign key (winning_team_id) references role_group(id)
		on update cascade
        on delete cascade#,
	#check ((winning_team_id is null and (select team_group_id 
	#from game where game.id = game_id) is null)
	#	or ((select group_id from role as r where id = winning_team_id)
    #        = (select team_group_id from game where game.id = game_id)))
);

create table participation(
	player_id int,
    session_id int,
    is_winner boolean default false,
    score int,
    primary key (player_id, session_id),
    foreign key (player_id) references player(id)
		on update cascade
        on delete cascade,
	foreign key (session_id) references session(id)
		on update cascade
        on delete cascade#,
	#check (score is null != (select g.has_score 
	#		from session as s 
	#		join game as g 
	#		on s.game_id = g.id 
	#		where s.id = session_id))
);

create table has_role(
	player_id int,
    session_id int,
    role_id int,
    primary key (player_id, session_id, role_id),
    foreign key (player_id) references player(id)
		on update cascade
        on delete cascade,
	foreign key (session_id) references session(id)
		on update cascade
        on delete cascade,
	foreign key (role_id) references role(id)
		on update cascade
        on delete cascade
);