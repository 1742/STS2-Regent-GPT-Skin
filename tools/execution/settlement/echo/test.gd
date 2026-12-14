extends SceneTree
const Stage = preload("res://echo/stage.gd")

func _initialize():
	call_deferred("check")

func check():
	var s=Stage.new()
	root.add_child(s)
	s.set_process(false)
	s.restart(0)
	s.actuate(false)
	assert(s.exit.phase<0.)
	s.elapsed=.34
	s.actuate(true)
	assert(s.exit.phase<0.)
	s.elapsed=.36
	s.actuate(true)
	assert(s.exit.phase==0.)
	for i in 26: s._process(1./24.)
	assert(s.reviewed and s.exit.handoffs==1)
	var total=1
	for i in 54:
		s.restart(294+i)
		s.pointer=Vector2(1090,215) if i%3!=0 else Vector2.ZERO
		s.present([.01,.093,.32][i%3])
		var held=s.panel.center
		if i%2==0: s.actuate(i%4==0)
		else:
			# Trigger time limit independently of the poster's last pose.
			s.exit.begin(s.panel,true)
		assert(s.exit.focus.distance_to(held)<.01)
		for j in 70:
			s.actuate(j%2==0)
			s._process(1./60.)
		total+=1
		assert(s.exit.handoffs==total and s.exit.begins==total)
		assert(not s.picture.visible and not s.panel.visible and not s.exit.paper.visible)
		assert(not s.exit.score.playing and s.reward.visible)
	for i in [8,9,90,158,171,183,205,208,226,230,239,270,527]:
		s.restart(i)
		s.actuate(true)
		if i==8:
			assert(s.exit.phase<0.)
			continue
		assert(s.exit.phase==0.)
		s._process(.28)
		s._process(.29)
		s._process(.51)
		total+=1
		assert(s.reviewed and s.exit.handoffs==total)
	s.restart(527)
	s._process(.01)
	s._process(.049)
	assert(s.exit.phase==0.)
	for i in 24: s._process(1./24.)
	assert(s.exit.handoffs==total+1)
	print("PASS input, all 54 phases, partial zoom, early skip, timeout and repeat guard ",total+1)
	s.free()
	quit()
