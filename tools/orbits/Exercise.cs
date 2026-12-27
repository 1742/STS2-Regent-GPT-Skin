                if(meteorTest){
                    var room=MegaCrit.Sts2.Core.Nodes.Rooms.NCombatRoom.Instance!;
                    var ui=room.Ui.Hand;
                    var view=ui.GetViewport();
                    var victims=combat.HittableEnemies.OrderByDescending(c=>c.CurrentHp).ToArray();
                    var near=victims.First();var far=victims.Last();
                    int initial=near.CurrentHp,other=far.CurrentHp;
                    if(near==far||initial<26||other<13)throw new Exception("Expected two durable targets");
                    async Task Frames(int n){
                        for(int i=0;i<n;i++)await tree.ToSignal(tree,SceneTree.SignalName.ProcessFrame);
                    }
                    void MoveTo(Vector2 p)=>view.PushInput(new InputEventMouseMotion{Position=p,GlobalPosition=p},true);
                    void Click(Vector2 p,bool down,MouseButton button=MouseButton.Left)=>view.PushInput(new InputEventMouseButton{Position=p,GlobalPosition=p,ButtonIndex=button,Pressed=down},true);
                    void CheckIdle(){
                        if(!body.Visible||!orb.Visible||action.Visible)throw new Exception("Not at rest");
                        var sk=body.Call("get_skeleton").AsGodotObject();
                        var anchor=sk.Call("find_bone","orb_anchor").AsGodotObject();
                        var point=new Vector2(anchor.Call("get_world_x").AsSingle(),-Math.Abs(anchor.Call("get_world_y").AsSingle()))*.205f;
                        if(orb.Position.DistanceTo(point+new Vector2(0,-32.53f))>5)throw new Exception("Detached orrery");
                    }
                    if(System.Environment.GetEnvironmentVariable("GPT_ORBIT_STRESS")=="4"){
                        NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                        foreach(var foe in victims){
                            await CreatureCmd.SetMaxHp(foe,500);await CreatureCmd.SetCurrentHp(foe,500);
                        }
                        async Task Multi<T>(string contact,int expected=0,int damage=0) where T:CardModel {
                            await Add<T>();
                            var card=hand.Cards.OfType<T>().Single();
                            if(card is CelestialMight){
                                expected=card.DynamicVars.HitCount.IntValue;
                                damage=expected*card.DynamicVars.Damage.IntValue;
                            }
                            if(card is Radiate){
                                var hits=(MegaCrit.Sts2.Core.Localization.DynamicVars.CalculatedVar)card.DynamicVars["CalculatedHits"];
                                int gain=expected-(int)hits.Calculate(null);
                                if(gain>0)await PlayerCmd.GainStars(gain,player);
                            }
                            await Frames(35);
                            var holder=ui.ActiveHolders.First(h=>h.CardNode?.Model==card);
                            var pos=holder.Hitbox.GetGlobalTransformWithCanvas()*(holder.Hitbox.Size*.5f);
                            var target=room.GetCreatureNode(near)!;
                            bool targeted=card is HeavenlyDrill or CelestialMight;
                            var dest=targeted?target.GetGlobalTransformWithCanvas().Origin-new Vector2(0,85):new Vector2(884,325);
                            int hp=victims.Sum(v=>v.CurrentHp),startEvent=BattleEffects.Events.Count;
                            testZone=false;MoveTo(pos);await Frames(3);Click(pos,true);await Frames(1);
                            if(!ui.InCardPlay)ui.Call("StartCardPlay",holder,false);
                            testZone=true;MoveTo(dest-new Vector2(0,140));await Frames(2);MoveTo(dest);await Frames(3);
                            if(targeted){
                                var manager=MegaCrit.Sts2.Core.Nodes.Combat.NTargetManager.Instance;
                                manager.OnNodeHovered(target);
                                var arrow=manager.GetNode<MegaCrit.Sts2.Core.Nodes.Combat.NTargetingArrow>("TargetingArrow");
                                HarmonyLib.AccessTools.Field(arrow.GetType(),"_followMouse").SetValue(arrow,false);
                                arrow.UpdateDrawingTo(dest);
                            }
                            await Frames(42);
                            if(!action.Visible||action.GetMeta("clip").AsString()!="aim")throw new Exception("No aim "+typeof(T).Name);
                            GD.Print("[study] release ",typeof(T).Name," frame=",Engine.GetProcessFrames());
                            Click(dest,false);
                            int seen=0;
                            for(int f=0;f<480 && seen<expected;f++){
                                await Frames(1);
                                int now=BattleEffects.Events.Skip(startEvent).Count(e=>e.Name.StartsWith(contact));
                                if(now!=seen)GD.Print("[study] ",typeof(T).Name," hit=",now," +",f+1," pose=",action.Visible?action.GetMeta("clip").AsString():"idle");
                                seen=now;
                            }
                            await Frames(92);CheckIdle();
                            int loss=hp-victims.Sum(v=>v.CurrentHp);
                            seen=BattleEffects.Events.Skip(startEvent).Count(e=>e.Name.StartsWith(contact));
                            GD.Print("[study] ",typeof(T).Name," contacts=",seen," damage=",loss);
                            if(seen!=expected||loss!=damage||hand.Cards.Contains(card))throw new Exception("Multi mismatch "+typeof(T).Name);
                        }
                        await Multi<Radiate>("pulse impact",8,24*victims.Length);
                        await PlayerCmd.SetStars(8,player);
                        await Multi<Stardust>("dust contact",8,40);
                        await PlayerCmd.SetEnergy(4,player);
                        await Multi<HeavenlyDrill>("lance hit ",8,64);
                        await PlayerCmd.SetEnergy(4,player);
                        await PlayerCmd.SetStars(8,player);
                        await Multi<CelestialMight>("star contact ");
                        GD.Print("[study] multi passed");
                        return;
                    }
                    int count=0;
                    async Task Drag(string tag,bool cancel,int frames,bool second=false,bool interrupt=false,int settle=42,bool switchTarget=false){
                        var victim=second?far:near;
                        // A queued play can still be in the model hand, after
                        // its visual holder has already left the hand UI.
                        var holder=ui.ActiveHolders.First(h=>h.CardNode?.Model is StrikeRegent s&&hand.Cards.Contains(s));
                        var card=(StrikeRegent)holder.CardNode!.Model!;
                        var pos=holder.Hitbox.GetGlobalTransformWithCanvas()*(holder.Hitbox.Size*.5f);
                        var target=room.GetCreatureNode(victim)!;
                        var aim=target.GetGlobalTransformWithCanvas().Origin-new Vector2(0,85);
                        int before=victim.CurrentHp,stock=hand.Cards.Count,energy=player.PlayerCombatState!.Energy;
                        testZone=false;MoveTo(pos);await Frames(3);
                        Click(pos,true);await Frames(1);
                        if(!ui.InCardPlay)ui.Call("StartCardPlay",holder,false);
                        testZone=true;MoveTo(aim-new Vector2(0,140));await Frames(2);
                        MoveTo(aim);await Frames(1);
                        var manager=MegaCrit.Sts2.Core.Nodes.Combat.NTargetManager.Instance;
                        for(int i=0;i<6&&!manager.IsInSelection;i++)await Frames(1);
                        if(!manager.IsInSelection)throw new Exception("No arrow "+tag);
                        manager.OnNodeHovered(target);
                        var arrow=manager.GetNode<MegaCrit.Sts2.Core.Nodes.Combat.NTargetingArrow>("TargetingArrow");
                        HarmonyLib.AccessTools.Field(arrow.GetType(),"_followMouse").SetValue(arrow,false);
                        arrow.UpdateDrawingTo(aim);
                        GD.Print("[study] arrow ",tag," target=",aim," frame=",Engine.GetProcessFrames());
                        if(tag=="survey"){
                            var alternate=room.GetCreatureNode(far)!;
                            var pos2=alternate.GetGlobalTransformWithCanvas().Origin-new Vector2(0,85);
                            var blank=new Vector2(958,240);
                            void Trace(string cue){
                                if(!manager.IsInSelection||!ui.InCardPlay||
                                   energy!=player.PlayerCombatState!.Energy||stock!=hand.Cards.Count||
                                   !action.Visible||action.GetMeta("clip").AsString()!="aim")
                                    throw new Exception("Lost long hold "+cue);
                                GD.Print("[study] survey ",cue," frame=",Engine.GetProcessFrames());
                            }
                            await Frames(380);Trace("far");
                            MoveTo(pos2);manager.OnNodeHovered(alternate);arrow.UpdateDrawingTo(pos2);
                            await Frames(342);Trace("away");
                            MoveTo(blank);manager.OnNodeUnhovered(alternate);arrow.UpdateDrawingTo(blank);
                            await Frames(30);Trace("return");
                            if(manager.Get(MegaCrit.Sts2.Core.Nodes.Combat.NTargetManager.PropertyName.HoveredNode).AsGodotObject()!=null)
                                throw new Exception("Still hovered");
                            MoveTo(pos2);manager.OnNodeHovered(alternate);arrow.UpdateDrawingTo(pos2);
                            await Frames(300);Trace("near");
                            MoveTo(aim);manager.OnNodeHovered(target);arrow.UpdateDrawingTo(aim);
                        }
                        if(switchTarget){
                            await Frames(18);
                            var alternate=room.GetCreatureNode(second?near:far)!;
                            var pos2=alternate.GetGlobalTransformWithCanvas().Origin-new Vector2(0,85);
                            MoveTo(pos2);manager.OnNodeHovered(alternate);arrow.UpdateDrawingTo(pos2);
                            await Frames(20);
                            MoveTo(aim);manager.OnNodeHovered(target);arrow.UpdateDrawingTo(aim);
                            GD.Print("[study] retarget ",tag," A-B-A");
                        }
                        await Frames(frames);
                        if(interrupt){
                            int hp=hero.CurrentHp;
                            await Damage(2);await Frames(4);
                            if(hero.CurrentHp!=hp-2||!BattleEffects.Events.Any(e=>e.Name=="hurt"))throw new Exception("Hit interruption failed");
                            GD.Print("[study] hurt passed");
                        }
                        GD.Print("[study] release ",tag," frame=",Engine.GetProcessFrames());
                        if(cancel){
                            Click(aim,true,MouseButton.Right);Click(aim,false,MouseButton.Right);Click(aim,false);
                            await Frames(settle);if(settle>=42)CheckIdle();
                            if(!hand.Cards.Contains(card)||before!=victim.CurrentHp||hand.Cards.Count!=stock||
                                player.PlayerCombatState!.Energy!=energy||ui.InCardPlay)throw new Exception("Cancellation "+tag);
                            GD.Print("[study] cancel passed ",tag," energy=",energy," hand=",stock," hp=",before);
                        }else{Click(aim,false);count++;}
                    }
                    if(!hand.Cards.OfType<StrikeRegent>().Any())await Add<StrikeRegent>();
                    await Frames(32);
                    if(System.Environment.GetEnvironmentVariable("GPT_WHEEL_CHAIN")=="1"){
                        NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                        foreach(bool auto in new[]{false,true}){
                            while(hand.Cards.OfType<Venerate>().Count()<3){
                                int stock=hand.Cards.Count;
                                await Add<Venerate>();
                                if(hand.Cards.Count<=stock)throw new Exception("No room for skill chain");
                            }
                            await Frames(36);CheckIdle();
                            var chain=hand.Cards.OfType<Venerate>().Take(3).ToArray();
                            int before=player.PlayerCombatState!.Stars;
                            for(int n=0;n<chain.Length;n++){
                                var model=chain[n];
                                if(auto){
                                    GD.Print("[study] auto wheel ",n," frame=",Engine.GetProcessFrames());
                                    await CardCmd.AutoPlay(new ThrowingPlayerChoiceContext(),model,null);
                                }else{
                                    var holder=ui.ActiveHolders.First(h=>h.CardNode?.Model==model);
                                    var pos=holder.Hitbox.GetGlobalTransformWithCanvas()*(holder.Hitbox.Size*.5f);
                                    var dest=new Vector2(884,325);
                                    testZone=false;MoveTo(pos);await Frames(3);
                                    Click(pos,true);await Frames(1);
                                    if(!ui.InCardPlay)ui.Call("StartCardPlay",holder,false);
                                    testZone=true;MoveTo(dest);await Frames(n==0?39:10);
                                    if(!action.Visible||action.GetMeta("clip").AsString()!="aim")throw new Exception("Chain pickup "+n);
                                    GD.Print("[study] manual wheel ",n," frame=",Engine.GetProcessFrames());
                                    Click(dest,false);await Frames(n==0?18:9);
                                }
                            }
                            await Frames(105);CheckIdle();
                            int gain=player.PlayerCombatState.Stars-before;
                            GD.Print("[study] wheel chain auto=",auto," gain=",gain);
                            if(chain.Any(card=>hand.Cards.Contains(card))||gain<=0)throw new Exception("Chain payment");
                        }
                        return;
                    }
                    if(System.Environment.GetEnvironmentVariable("GPT_ORBIT_STRESS")=="3"){
                        bool lordTest=System.Environment.GetEnvironmentVariable("GPT_LORD_STUDY")=="1";
                        bool flatTest=lordTest||System.Environment.GetEnvironmentVariable("GPT_FLAT")=="1";
                        if(flatTest){
                            await Frames(75);CheckIdle();
                            var hpBefore=hero.CurrentHp;
                            await Damage(2);await Frames(84);CheckIdle();
                            if(hero.CurrentHp!=hpBefore-2||!BattleEffects.Events.Any(e=>e.Name=="hurt"))throw new Exception("C hurt");
                            GD.Print(lordTest?"[study] Lord hurt passed":"[study] C hurt passed");
                        }
                        if(!hand.Cards.OfType<Venerate>().Any())await Add<Venerate>();
                        await Frames(30);
                        foreach(bool cancelSkill in new[]{true,false}){
                            var holder=ui.ActiveHolders.First(h=>h.CardNode?.Model is Venerate v&&hand.Cards.Contains(v));
                            var skill=(Venerate)holder.CardNode!.Model!;
                            var pos=holder.Hitbox.GetGlobalTransformWithCanvas()*(holder.Hitbox.Size*.5f);
                            var dest=new Vector2(884,325);
                            testZone=false;MoveTo(pos);await Frames(3);
                            Click(pos,true);await Frames(1);
                            if(!ui.InCardPlay)ui.Call("StartCardPlay",holder,false);
                            testZone=true;MoveTo(dest);await Frames(cancelSkill?35:78);
                            if(!action.Visible||action.GetMeta("clip").AsString()!="aim")throw new Exception("Skill pickup");
                            if(cancelSkill){Click(dest,true,MouseButton.Right);Click(dest,false,MouseButton.Right);}
                            Click(dest,false);await Frames(10);
                            if(!action.Visible||action.GetMeta("clip").AsString()!=(cancelSkill?"cancel":"skill"))
                                throw new Exception("Skill transition");
                            if(action.GetMeta("orbit_actor").AsInt32()!=80)throw new Exception("Wrong skill actor");
                            await Frames(88);CheckIdle();
                            if(hand.Cards.Contains(skill)!=cancelSkill)throw new Exception("Skill payment");
                            GD.Print("[study] skill passed cancel=",cancelSkill);
                        }
                        await Add<Venerate>();await Frames(30);
                        var automatic=hand.Cards.OfType<Venerate>().First();
                        int starsBefore=player.PlayerCombatState!.Stars;
                        var autoCast=CardCmd.AutoPlay(new ThrowingPlayerChoiceContext(),automatic,null);
                        int wheelFrames=0;
                        for(int i=0;i<100;i++){
                            await Frames(1);
                            if(action.Visible && action.GetMeta("clip").AsString()=="skill" &&
                               action.GetMeta("orbit_actor").AsInt32()==80)wheelFrames++;
                        }
                        await autoCast;CheckIdle();
                        if(wheelFrames<50||wheelFrames>56||hand.Cards.Contains(automatic)||
                           player.PlayerCombatState.Stars<=starsBefore)throw new Exception("Automatic wheel "+wheelFrames);
                        GD.Print("[study] auto wheel passed frames=",wheelFrames);
                        await Drag("after skill",false,45);
                        await Frames(105);CheckIdle();
                        if(initial-near.CurrentHp!=6)throw new Exception("Strike after skill");
                        if(flatTest){
                            GD.Print(lordTest?"[study] Lord skill to strike passed":"[study] C skill to strike passed");
                            if(lordTest){
                                if(!hand.Cards.OfType<StrikeRegent>().Any())await Add<StrikeRegent>();
                                await Frames(24);
                                await Drag("Lord retract",true,58,settle:70);
                                await Play<DefendRegent>();
                                if(hero.Block!=5)throw new Exception("Lord guard after retract");
                                GD.Print("[study] Lord guard passed");
                            }
                            return;
                        }
                        await Play<DefendRegent>();
                        if(hero.Block!=5)throw new Exception("Guard after skill");
                        GD.Print("[study] skill to strike and guard passed");
                        return;
                    }
                    if(System.Environment.GetEnvironmentVariable("GPT_ORBIT_STRESS")=="2"){
                        int energy=player.PlayerCombatState!.Energy,stock=hand.Cards.Count;
                        await Drag("survey",false,388);
                        await Frames(105);CheckIdle();
                        if(initial-near.CurrentHp!=6||other!=far.CurrentHp||stock-hand.Cards.Count!=1||
                           energy-player.PlayerCombatState!.Energy!=1)throw new Exception("Survey payment");
                        await Add<StrikeRegent>();await Frames(32);
                        await Drag("decline",true,466,true);
                        await Frames(25);CheckIdle();
                        if(initial-near.CurrentHp!=6||other!=far.CurrentHp||
                           BattleEffects.Events.Count(e=>e.Name.StartsWith("star drop contact"))!=1||
                           BattleEffects.Events.Count(e=>e.Name.StartsWith("hit "))!=1)throw new Exception("Survey hit");
                        GD.Print("[study] survey passed hp=",near.CurrentHp," / ",far.CurrentHp," cost=1 contacts=1");
                        return;
                    }
                    if(System.Environment.GetEnvironmentVariable("GPT_ORBIT_STRESS")=="1"){
                        await Drag("retract",true,16,settle:3);
                        await Drag("again",true,8,true,settle:2);
                        await Drag("hover",true,32,settle:3,switchTarget:true);
                        await Drag("rescue",false,9);
                        await Frames(96);CheckIdle();
                        if(initial-near.CurrentHp!=6||other!=far.CurrentHp)throw new Exception("Re-grab damage");
                        for(int i=0;i<4;i++)await Add<StrikeRegent>();
                        await Frames(36);
                        int energy=player.PlayerCombatState!.Energy,stock=hand.Cards.Count;
                        await Drag("zip1",false,48,true);
                        await Frames(4);await Drag("zip2",false,1);
                        await Frames(5);await Drag("zip3",false,4,true);
                        await Frames(6);await Drag("zip4",false,8);
                        await Frames(112);CheckIdle();
                        if(initial-near.CurrentHp!=18||other-far.CurrentHp!=12||stock-hand.Cards.Count!=4||
                           energy-player.PlayerCombatState!.Energy!=4||
                           BattleEffects.Events.Count(e=>e.Name.StartsWith("star drop contact"))!=5||
                           BattleEffects.Events.Count(e=>e.Name.StartsWith("hit "))!=5)
                            throw new Exception("Rapid input, spent cards, energy or effect count");
                        GD.Print("[study] rush passed hp=",near.CurrentHp," / ",far.CurrentHp," cost=4 cards=4 contacts=5");
                        return;
                    }
                    await Drag("early",true,9);
                    await Drag("held",true,63);
                    await Drag("long",false,355);
                    await Frames(100);CheckIdle();
                    if(initial-near.CurrentHp!=6)throw new Exception("Long hold damage");
                    GD.Print("[study] long HP ",initial," -> ",near.CurrentHp);
                    await Add<StrikeRegent>();await Frames(28);
                    await Drag("tap",false,1,true);
                    await Frames(100);CheckIdle();
                    if(other-far.CurrentHp!=6)throw new Exception("Quick damage");
                    GD.Print("[study] tap HP ",other," -> ",far.CurrentHp);
                    for(int i=0;i<3;i++)await Add<StrikeRegent>();
                    await Frames(35);
                    await Drag("first",false,34);
                    await Frames(17);
                    await Drag("second",false,9,true);
                    await Frames(17);
                    await Drag("third",false,19);
                    await Frames(103);CheckIdle();
                    if(initial-near.CurrentHp!=18||other-far.CurrentHp!=12)throw new Exception("Chain damage");
                    GD.Print("[study] chain passed HP ",initial," -> ",near.CurrentHp," / ",other," -> ",far.CurrentHp);
                    await Add<StrikeRegent>();await Frames(35);
                    await Drag("interrupt",true,42,false,true);
                    await Play<DefendRegent>();
                    if(hero.Block!=5||BattleEffects.Events.Count(e=>e.Name.StartsWith("star drop contact"))!=count||
                        BattleEffects.Events.Count(e=>e.Name.StartsWith("hit "))!=count)throw new Exception("Strike or guard mismatch");
                    GD.Print("[study] guard passed contacts=",count);
                    return;
                }
