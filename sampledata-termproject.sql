
insert into game(name, has_score, team_group_id) values 
("Root", true, null);

insert into role_group(name, game_id) values
("Faction", 1);

insert into role(name, group_id) values
("Marquise de Cat", 1),		# 1
("Eyrie Dynasties", 1),		# 2
("Woodland Alliance", 1),	# 3
("Vagabond", 1),			# 4
("Lord of the Hundrends", 1),#5
("Keepers in Iron", 1),		# 6
("Lizard Cult", 1),			# 7
("Riverfolk Company", 1),	# 8
("Underground Duchy", 1),	# 9
("Corvid Conspiracy", 1);	# 10

update role set max_per_game = 2 where id = 4;

insert into role_group(name, game_id, is_unique) values
("Faction Type", 1, false);

insert into role(name, group_id) values
("Militant", 2),
("Insurgent", 2);

insert into implied_role(initial_role_id, implied_role_id) values
(1, 11),
(2, 11),
(3, 12),
(4, 12),
(5, 11),
(6, 11),
(7, 12),
(8, 12),
(9, 11),
(10, 12);

insert into player(name) values
("Ava"),	# 1
("Bob"),	# 2
("Chris"),	# 3
("Dean"),	# 4
("Ellie"),	# 5
("Frank");	# 6

insert into session(game_id, session_date) values
(1, Date("2025-05-06")), # 15
(1, Date("2025-06-06")), # 16
(1, Date("2025-06-23")), # 17
(1, Date("2025-08-10")), # 18
(1, Date("2025-11-03")), # 19
(1, Date("2026-01-24")), # 20
(1, Date("2026-02-07")); # 21

insert into participation(player_id, session_id, is_winner, score) values
(1, 15, false, 13), (2, 15, false, 18), (3, 15, true, 30), (4, 15, false, 25),
(1, 16, false, 20), (2, 16, true, 30), (3, 16, false, 23), (4, 16, false, 6),
(2, 17, false, 27), (3, 17, false, 26), (4, 17, true, 30), (5, 17, false, 18),
(1, 18, false, 9), (2, 18, false, null), (3, 18, false, 22), (4, 18, false, 17), (5, 18, true, 30),
(1, 19, false, 18), (2, 19, true, 30), (3, 19, false, 19), (5, 19, false, 19),
(2, 20, false, 22), (4, 20, false, 22), (5, 20, true, 30), (6, 20, false, 8),
(1, 21, true, 30), (2, 21, true, null), (4, 21, false, null), (5, 21, false, 27), (6, 21, false, 18);

insert into has_role(player_id, session_id, role_id) values
(1, 15, 1), (2, 15, 2), (3, 15, 3), (4, 15, 4),
(1, 16, 3), (2, 16, 2), (3, 16, 4), (4, 16, 1),
(2, 17, 4), (3, 17, 5), (4, 17, 1), (5, 17, 6),
(1, 18, 5), (2, 18, 6), (3, 18, 2), (4, 18, 1), (5, 18, 4),
(1, 19, 8), (2, 19, 4), (3, 19, 7), (5, 19, 5),
(2, 20, 7), (4, 20, 5), (5, 20, 4), (6, 20, 4),
(1, 21, 10), (2, 21, 4), (4, 21, 9), (5, 21, 7), (6, 21, 1);
