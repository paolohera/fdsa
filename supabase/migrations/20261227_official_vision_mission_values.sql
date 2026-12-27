-- Official vision, mission and core values, as supplied by the school
update public.vision_mission
set body = 'FDSA Aviation College of Science and Technology Inc. aspires to be one of the country’s leading institutions of excellence in aviation, science, technology, and business education—developing competent, ethical, and safety-driven professionals for the benefit of mankind.'
where key = 'vision';

update public.vision_mission
set body = 'FDSA Aviation College of Science and Technology Inc. is committed to delivering learner-centered holistic education and training that develops competent, ethical, and competitive professionals and leaders compliant with national standards. Through strong industry collaborations, research and development, and educational innovation, it advances science, technology, and business education, promotes safety and sustainability, and contributes to national development and the communities it serves.'
where key = 'mission';

update public.core_values
set body = 'Above all is our faith to God, to provide us the knowledge, understanding and wisdom, to carry on our mission and vision.'
where letter = 'F';

update public.core_values
set body = 'First and foremost the duties in our assigned position with complete transparency and honesty.'
where letter = 'D';

update public.core_values
set body = 'Without any reservation and impartially extending our services to students, parents and to the community with dignified commitment and responsiveness to the public interest over and above personal interest.'
where letter = 'S';

update public.core_values
set body = 'Our institution is accountable to parents, students, Board of trustees and to the Government agencies implementing educational programs according to the mandated Philippine Educational Acts.'
where letter = 'A';
