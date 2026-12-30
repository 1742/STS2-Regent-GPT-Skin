using MegaCrit.Sts2.Core.Nodes.HoverTips;
using MegaCrit.Sts2.Core.Models.Powers;
using MegaCrit.Sts2.Core.Commands;
using MegaCrit.Sts2.Core.Entities.Cards;
using MegaCrit.Sts2.Core.GameActions.Multiplayer;
using MegaCrit.Sts2.Core.ValueProps;
using Godot;
using MegaCrit.Sts2.Core.Nodes.Screens.Shops;
using MegaCrit.Sts2.Core.Nodes.Screens.TreasureRoomRelic;
using MegaCrit.Sts2.Core.Entities.TreasureRelicPicking;
using MegaCrit.Sts2.Core.Nodes.RestSite;
using MegaCrit.Sts2.Core.Combat;
using MegaCrit.Sts2.Core.Entities.Players;
using MegaCrit.Sts2.Core.Models;
using MegaCrit.Sts2.Core.Models.Cards;
using MegaCrit.Sts2.Core.Models.Characters;
using MegaCrit.Sts2.Core.Models.Encounters;
using MegaCrit.Sts2.Core.Nodes;
using MegaCrit.Sts2.Core.Nodes.CommonUi;
using MegaCrit.Sts2.Core.Rooms;
using MegaCrit.Sts2.Core.Runs;
using MegaCrit.Sts2.Core.Saves;
using MegaCrit.Sts2.Core.Unlocks;
using MegaCrit.Sts2.Core.Nodes.Screens.CharacterSelect;
using MegaCrit.Sts2.Core.Assets;
using MegaCrit.Sts2.Core.HoverTips;
using MegaCrit.Sts2.Core.Localization;
using MegaCrit.Sts2.Core.Nodes.Cards;
using MegaCrit.Sts2.Core.Nodes.Screens.CardLibrary;
using MegaCrit.Sts2.Core.Nodes.Screens.CardSelection;

namespace GPTRegent;

// Built only into the isolated test variant. Use the normal game action queue.
internal static class CombatTest
{
    private static int leaked;
    private static bool monitoring;
    private static void LogSound(string __0,bool __runOriginal){
        if(!__runOriginal)return;
        if(monitoring && Execution.CombatSound(__0))leaked++;
        GD.Print("[test] audio ",Time.GetTicksMsec()," ",__0);
    }

    public static void Start(SceneTree tree)
    {
        var args = OS.GetCmdlineArgs();
        var output = System.Environment.GetEnvironmentVariable("GPT_REGENT_CAPTURE");
        if (output == null || !args.Contains("--force-steam=off") || !args.Contains("--clientId=40004")) return;
        Callable.From(() => { _ = Run(tree,output); }).CallDeferred();
    }

    private static async Task Run(SceneTree tree,string path)
    {
        async Task Wait(double t) => await tree.ToSignal(tree.CreateTimer(t),SceneTreeTimer.SignalName.Timeout);
        void Shot(string name)
        {
            using var image = tree.Root.GetTexture().GetImage();
            if (image.SavePng(Path.Combine(path,name+".png")) != Error.Ok) throw new IOException(name);
        }
        try
        {
            GD.Print("[test] starting offline combat");
            while (NGame.Instance == null) await Wait(.1);
            await NGame.Instance.GameStartupComplete;
#if VOID_LORD
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_INK_CHECK") is {Length:>0} originalInk){
                BattleEffects.CheckInk(originalInk);
                NGame.Instance.Quit();return;
            }
#endif
#if LORD_PACKED
            if(System.Environment.GetEnvironmentVariable("GPT_CHARACTER_GALLERY") is {Length:>0} clips){
                await Motions.Gallery(tree,path,clips);
                GD.Print("[test] character gallery passed");
                NGame.Instance.Quit();return;
            }
#endif
            var textLanguage=System.Environment.GetEnvironmentVariable("GPT_REGENT_TEXT_LANGUAGE") ?? "zhs";
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_TEXT")=="1")
            {
                LocManager.Instance.SetLanguage(textLanguage);
                foreach(var name in new[]{"characters","ancients","epochs"})
                {
                    Dictionary<string,string> ReadTable(string prefix) =>
                        System.Text.Json.JsonSerializer.Deserialize<Dictionary<string,string>>(
                            Godot.FileAccess.GetFileAsString(prefix+"/localization/"+textLanguage+"/"+name+".json"))!;
                    var expectedText=ReadTable("res:/");
                    if(name!="epochs")
                        foreach(var pair in ReadTable("res://GPTRegentText")) expectedText[pair.Key]=pair.Value;
                    var live=LocManager.Instance.GetTable(name);
                    foreach(var pair in expectedText)
                        if(live.GetRawText(pair.Key)!=pair.Value) throw new InvalidDataException(name+" "+pair.Key);
                    GD.Print("[test] live ",textLanguage," ",name," matched ",expectedText.Count," entries");
                }
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_INLINE")=="1")
                LocManager.Instance.SetLanguage("zhs");
            await Wait(2);
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_OUTFIT")=="alternate"){
                SkinSettings.Set("alternateOutfit",true);SkinSettings.Save();
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_OUTFIT")=="lord"){
                SkinSettings.Set("alternateOutfit",false);SkinSettings.Save();
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_FORCE_DAYBREAK")=="1")
                RitsuSettingsPage.SetExecution(SkinSettings.Daybreak,0);
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_TRIGGER") is "blade" or "normal" or "form"){
                SkinSettings.MinimumDamage=0;
                SkinSettings.Animation=SkinSettings.ByCard;
                SkinSettings.Set(SkinSettings.SecondForm,System.Environment.GetEnvironmentVariable("GPT_REGENT_TRIGGER")=="form");
                SkinSettings.Save();
            }
            Shot("menu");
            GD.Print("[test] menu modal ",NModalContainer.Instance?.OpenModal?.GetType().Name);
            NModalContainer.Instance?.Clear();
            if (System.Environment.GetEnvironmentVariable("GPT_REGENT_SELECT")=="1")
            {
                var menu=NGame.Instance.MainMenu!;
                menu.OpenSingleplayerSubmenu();
                await Wait(.6);
                var stack=menu.SubmenuStack;
                var screen=stack.GetSubmenuType<NCharacterSelectScreen>();
                screen.InitializeSingleplayer();
                stack.Push(screen);
                await Wait(1.3);
                NModalContainer.Instance?.Clear();
                var buttons=screen.GetNode<Control>("CharSelectButtons/ButtonContainer").GetChildren().OfType<NCharacterSelectButton>().ToArray();
                var regent=buttons.First(b=>!b.IsRandom && b.Character is Regent);
                buttons[0].Select();
                await Wait(.8);
                Shot("unselected");
                GD.Print("[test] Regent initially locked ",regent.IsLocked);
                if(regent.IsLocked)regent.DebugUnlock();
                regent.Select();
                await Wait(1.3);
                NModalContainer.Instance?.Clear();
                await Wait(.5);
                Shot("select");
                if(screen.FindChild("GPTAppearance",true,false)!=null)throw new Exception("Unexpected outfit switch");
                async Task CheckOrrery(){
                    if(System.Environment.GetEnvironmentVariable("GPT_REGENT_PREVIEW")!="1")return;
                    var preview=screen.FindChild("STS2CharacterModelPreview",true,false)??throw new Exception("Missing Skin Changer preview");
                    var orb=preview.FindChildren("Orrery","Sprite2D",true,false).OfType<Sprite2D>().Single(s=>s.IsVisibleInTree());
                    if(orb.Texture==null)throw new Exception("Preview orrery missing texture");
                    var frame=orb.GetMeta("frame").AsInt32();
                    await Wait(.25);
                    if(orb.GetMeta("frame").AsInt32()==frame)throw new Exception("Preview orrery stopped");
                    var body=orb.GetParent().GetNode<Node2D>("Body");
                    var anchor=body.Call("get_skeleton").AsGodotObject().Call("find_bone","orb_anchor").AsGodotObject();
                    var palm=SkinSettings.Alternate?orb.GetMeta("c1_wrist").AsVector2():
                        new Vector2(anchor.Call("get_world_x").AsSingle(),-Math.Abs(anchor.Call("get_world_y").AsSingle()))*.205f;
                    var offset=orb.Position-palm;
                    GD.Print("[test] preview orrery ",SkinSettings.Alternate?"Astra":"Lord"," offset=",offset);
                    if(Math.Abs(offset.X-(SkinSettings.Alternate?12:0))>5||Math.Abs(offset.Y+34)>5)
                        throw new Exception("Preview orrery off palm");
                }
                await CheckOrrery();
                var bg=screen.GetNode<Control>("AnimatedBg");
                if(bg.FindChild("GPTSanctuary",true,false)==null)throw new Exception("Animated sanctuary missing");
                GD.Print("[test] icon ",regent.GetNode<TextureRect>("%Icon").Texture.ResourcePath);
                foreach(var size in new[]{new Vector2I(1024,768),new Vector2I(1600,720),new Vector2I(1280,720)}){
                    tree.Root.Size=size;
                    await Wait(.7);
                    Shot($"select-{size.X}");
                }
                buttons[0].Select();
                await Wait(.6);
                if(bg.FindChild("GPTSanctuary",true,false)!=null)throw new Exception("Stale background");
                regent.Select();
                await Wait(1);
                Shot("reselect");
                if(bg.FindChild("GPTSanctuary",true,false)==null)throw new Exception("Reselect failed");
                // Preview the complete row without granting any profile unlocks.
                foreach(var button in buttons){button.DebugUnlock();button.Visible=true;}
                await Wait(.8);
                Shot("full-row");
                await CheckOrrery();
                if(System.Environment.GetEnvironmentVariable("GPT_REGENT_SELECT_VIDEO")=="1"){
                    var clock=System.Diagnostics.Stopwatch.StartNew();
                    var captureTimes=new List<string>();
                    while(clock.Elapsed.TotalSeconds<12.2){
                        await tree.ToSignal(RenderingServer.Singleton,RenderingServer.SignalName.FramePostDraw);
                        double now=clock.Elapsed.TotalSeconds;
                        if(now<captureTimes.Count/30.0)continue;
                        using var capturedImage=tree.Root.GetTexture().GetImage();
                        if(capturedImage.SaveJpg(Path.Combine(path,$"frame{captureTimes.Count:D4}.jpg"),.96f)!=Error.Ok)throw new IOException("select capture");
                        captureTimes.Add(now.ToString(System.Globalization.CultureInfo.InvariantCulture));
                    }
                    File.WriteAllLines(Path.Combine(path,"times.txt"),captureTimes);

                }
                GD.Print("[test] select passed");
                NGame.Instance.Quit();return;
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_SETTINGS")=="language"){
                RitsuSettingsPage.CheckLanguages();
                foreach(bool value in new[]{false,true}){
                    RitsuSettingsPage.Exercise(SkinSettings.SecondForm,value);
                    SkinSettings.Load();
                    if(SkinSettings.Enabled(SkinSettings.SecondForm)!=value)throw new Exception("Form setting lost");
                }
                GD.Print("[test] languages passed");
                NGame.Instance.Quit();return;
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_EXECUTION") is "threshold" or "below" or "never"){
                if(SkinSettings.Animation!=SkinSettings.ByCard || SkinSettings.MinimumDamage!=100)
                    throw new Exception("Unexpected execution defaults");
                RitsuSettingsPage.Exercise(SkinSettings.CombatHover,false);
                SkinSettings.Set("alternateOutfit",false);
                SkinSettings.Save();
                SkinSettings.Load();
                RitsuSettingsPage.SetExecution(SkinSettings.Never,500);
                if(!SkinSettings.Alternate || SkinSettings.Enabled(SkinSettings.CombatHover))
                    throw new Exception("Legacy settings lost");
                SkinSettings.Set("alternateOutfit",true);
                RitsuSettingsPage.Exercise(SkinSettings.CombatHover,true);
                if(SkinSettings.Animation!=SkinSettings.Never || SkinSettings.MinimumDamage!=500)
                    throw new Exception("Execution settings lost");
                var mode=System.Environment.GetEnvironmentVariable("GPT_REGENT_EXECUTION");
                RitsuSettingsPage.SetExecution(mode switch{
                    "never"=>SkinSettings.Never,"threshold"=>SkinSettings.Eclipse,_=>SkinSettings.ByCard
                },mode switch{"threshold"=>14,"below"=>15,_=>0});
                GD.Print("[test] saved execution ",SkinSettings.Animation," minimum ",SkinSettings.MinimumDamage);
            }
            string? settingsMode=System.Environment.GetEnvironmentVariable("GPT_REGENT_SETTINGS");
            bool settingsOn=settingsMode=="on";
            void Switch(string key,bool value){
                if(key is "cardFrames" or "combatHud"){RitsuSettingsPage.Exercise(key,value);return;}
                var others=SkinSettings.Keys.Where(k=>k!=key).ToDictionary(k=>k,SkinSettings.Enabled);
                RitsuSettingsPage.Exercise(key,value);
                SkinSettings.Load();
                if(SkinSettings.Enabled(key)!=value || others.Any(p=>SkinSettings.Enabled(p.Key)!=p.Value))
                    throw new Exception("Setting did not persist independently: "+key);
            }
            if(settingsMode is "visuals" or "stock"){
                RitsuSettingsPage.CheckLanguages();
                foreach(bool value in new[]{false,true}){
                    RitsuSettingsPage.Exercise(SkinSettings.SecondForm,value);
                    SkinSettings.Load();
                    if(SkinSettings.Enabled(SkinSettings.SecondForm)!=value)throw new Exception("Form setting lost");
                }
                if(settingsMode=="stock"){
                    Switch("combatHud",false);
                    Switch("cardFrames",false);
                }
            }else if(settingsMode=="absent"){
                if(AppDomain.CurrentDomain.GetAssemblies().Any(a=>a.GetName().Name=="STS2-RitsuLib.Runtime") ||
                   SkinSettings.Keys.Any(k=>!SkinSettings.Enabled(k)))throw new Exception("No-library defaults");
            }else if(settingsMode!=null){
                if(SkinSettings.Keys.Any(k=>SkinSettings.Enabled(k)==settingsOn))throw new Exception("Unexpected saved defaults");
                var sample=ModelDb.Card<SevenStars>();
                var before=(sample.Portrait,sample.BigPortrait);
                foreach(var key in SkinSettings.Keys)Switch(key,settingsOn);
                if(before.Item1==null || before.Item2==null || before!=(sample.Portrait,sample.BigPortrait))
                    throw new Exception("Character settings changed the independent card art");
            }
            SaveManager.Instance.SetFtuesEnabled(false);
            var player = Player.CreateForNewRun<Regent>(new UnlockState(SaveManager.Instance.Progress),1UL);
            await NGame.Instance.StartNewSingleplayerRun(player,false,ActModel.GetDefaultList(),
                Array.Empty<ModifierModel>(),"GPTIDLE",GameMode.Standard,false);
            await Wait(1);
            var merchantOutfit=System.Environment.GetEnvironmentVariable("GPT_REGENT_FAKE_MERCHANT");
            if(merchantOutfit is "astra" or "lord"){
                SkinSettings.Set("alternateOutfit",merchantOutfit=="astra");
                var room=(EventRoom)await RunManager.Instance.EnterRoomDebug(RoomType.Event,
                    model:ModelDb.Event<MegaCrit.Sts2.Core.Models.Events.FakeMerchant>());
                await Wait(2);
                void CheckActor(Node scene,string label){
                    var actor=scene.FindChildren("GPTRegent","",true,false).Single();
                    if(!actor.GetNode<Node2D>("Body").IsVisibleInTree() ||
                       actor.GetNode<Sprite2D>("Orrery").Texture==null ||
                       actor.GetParent().GetNode<Node2D>("Visuals").Modulate.A!=0)
                        throw new Exception("Wrong Regent visual in "+label);
                    Shot(label);
                }
                CheckActor(MegaCrit.Sts2.Core.Nodes.Rooms.NEventRoom.Instance!,"fake-merchant");
                var merchant=(MegaCrit.Sts2.Core.Models.Events.FakeMerchant)room.LocalMutableEvent;
                await merchant.FoulPotionThrown(ModelDb.Potion<MegaCrit.Sts2.Core.Models.Potions.FoulPotion>());
                await Wait(4);
                CheckActor(MegaCrit.Sts2.Core.Nodes.Rooms.NCombatRoom.Instance!,"fake-fight");
                GD.Print("[test] fake merchant passed");
                NGame.Instance.Quit();return;
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_RESET") is "1" or "stock"){
                bool custom=System.Environment.GetEnvironmentVariable("GPT_REGENT_RESET")=="1";
                if(settingsMode=="visuals")Switch(SkinSettings.RestButton,custom);
                await CreatureCmd.SetCurrentHp(player.Creature,30);
                await RunManager.Instance.EnterRoomDebug(RoomType.RestSite);
                await Wait(2);NModalContainer.Instance?.Clear();await Wait(.7);
                var button=tree.Root.FindChildren("*","",true,false).OfType<NRestSiteButton>()
                    .Single(b=>b.Option is MegaCrit.Sts2.Core.Entities.RestSite.HealRestSiteOption);
                var loc=LocManager.Instance;
                string previous=loc.Language;
                try{
                    foreach(string lang in new[]{"zhs","eng","zhs"}){
                        loc.SetLanguage(lang);await Wait(.6);Shot("reset-"+lang);
                        var icon=button.GetNode<TextureRect>("%Icon");
                        var title=button.GetNode<Label>("%Label").Text;
                        GD.Print("[test] reset ",lang," ",title," ",icon.Texture?.ResourceName," ",icon.Size);
                        if(custom ? icon.Texture?.ResourceName!="reset-"+lang || title!=(lang=="zhs"?"重置":"Reset")
                                  : icon.Texture?.ResourceName.StartsWith("reset-")==true || title is "重置" or "Reset")
                            throw new Exception("Wrong reset locale");
                    }
                }finally{loc.SetLanguage(previous);}
                var before=player.Creature.CurrentHp;
                var heal=MegaCrit.Sts2.Core.Entities.RestSite.HealRestSiteOption.GetHealAmount(player);
                button.Call("OnRelease");
                await Wait(3);Shot("reset-heal");
                GD.Print("[test] reset heal ",before," + ",heal," -> ",player.Creature.CurrentHp);
                if(player.Creature.CurrentHp!=before+decimal.Floor(heal))throw new Exception("Reset heal mismatch");
                GD.Print("[test] reset passed");
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_EVENT_SHOTS")=="1")
            {
                LocManager.Instance.SetLanguage(textLanguage);
                var manager=RunManager.Instance;
                async Task<EventModel> Enter(EventModel model)
                {
                    var room=(EventRoom)await manager.EnterRoomDebug(RoomType.Event,model:model);
                    await Wait(1.5);
                    return room.LocalMutableEvent;
                }
                void Choose(EventModel model,int index) =>
                    MegaCrit.Sts2.Core.Nodes.Rooms.NEventRoom.Instance!.OptionButtonClicked(model.CurrentOptions[index],index);
                var aroma=await Enter(ModelDb.Event<MegaCrit.Sts2.Core.Models.Events.AromaOfChaos>());
                var selector=new MegaCrit.Sts2.Core.TestSupport.TestCardSelector();
                selector.PrepareToSelect(new int[]{0});
                using(manager.CardSelectorStack.UseSelector(player,selector))
                {
                    Choose(aroma,1);
                    await manager.EventSynchronizer.AwaitPendingOptionTasks();
                    await Wait(6);
                    if(!aroma.IsFinished)throw new Exception("Aroma incomplete");
                    Shot("aroma");
                }
                var treasury=await Enter(ModelDb.Event<MegaCrit.Sts2.Core.Models.Events.SunkenTreasury>());
                Choose(treasury,1);
                await manager.EventSynchronizer.AwaitPendingOptionTasks();
                await Wait(7);
                if(!treasury.IsFinished)throw new Exception("Treasury incomplete");
                Shot("treasury");
                var architect=await Enter(ModelDb.Event<MegaCrit.Sts2.Core.Models.Events.TheArchitect>());
                await Wait(4);
                Shot("architect-opening");
                for(int i=0;i<2;i++)
                {
                    Choose(architect,0);
                    await Wait(2);
                    Shot("architect-"+(i+2));
                }
                GD.Print("[test] event screenshots passed");
                NGame.Instance.Quit();return;
            }
            if(settingsMode is "off" or "on"){
                foreach(var room in new[]{RoomType.Shop,RoomType.RestSite}){
                    await RunManager.Instance.EnterRoomDebug(room);await Wait(2);
                    NModalContainer.Instance?.Clear();await Wait(.5);
                    var panel=(Sprite2D)tree.Root.FindChild("DailyHover",true,false)!;
                    var actor=panel.GetParent();
                    var hit=actor is NRestSiteCharacter rest?rest.Hitbox:actor.GetNode<Control>("DailyHit");
                    await VerifyHover(panel,hit.GetGlobalTransformWithCanvas()*(hit.Size*.5f),SkinSettings.RoomHover,room.ToString());
                }
            }
            async Task VerifyHover(Sprite2D panel,Vector2 point,string key,string name){
                var view=panel.GetViewport();
                void Move()=>view.PushInput(new InputEventMouseMotion{Position=point,GlobalPosition=point},true);
                tree.ProcessFrame+=Move;
                try{
                    foreach(bool value in new[]{settingsOn,!settingsOn,settingsOn}){
                        Switch(key,value);
                        await Wait(.65);
                        if(panel.IsVisibleInTree()!=value)throw new Exception(name+" hover expected "+value);
                        Shot(name+"-"+value);
                    }
                }finally{tree.ProcessFrame-=Move;}
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_DAILY")=="1"){
                string? lastPic=null;
                foreach(var roomType in new[]{RoomType.Shop,RoomType.RestSite}){
                    await RunManager.Instance.EnterRoomDebug(roomType);
                    await Wait(2);NModalContainer.Instance?.Clear();await Wait(.7);
                    var panel=(Sprite2D)tree.Root.FindChild("DailyHover",true,false)!;
                    var actor=(Node2D)panel.GetParent();
                    var hit=actor is NRestSiteCharacter restSeat?restSeat.Hitbox:actor.GetNode<Control>("DailyHit");
                    var view=actor.GetViewport();
                    var away=new Vector2(15,100);
                    var point=away;
                    void Move()=>view.PushInput(new InputEventMouseMotion{Position=point,GlobalPosition=point},true);
                    tree.ProcessFrame+=Move;
                    var center=hit.GetGlobalTransformWithCanvas()*(hit.Size*.5f);
                    GD.Print("[test] daily ",roomType," viewport ",view.GetVisibleRect()," actor ",actor.GetGlobalTransformWithCanvas()," hit ",center," size ",hit.Size," filter ",hit.MouseFilter);
                    var seen=new HashSet<string>();
                    for(int i=0;i<8;i++){
                        point=center;Move();await Wait(.55);
                        if(!panel.IsVisibleInTree())throw new Exception("Missing daily "+view.GuiGetHoveredControl()?.GetPath());
                        var key=panel.Texture.ResourceName;
                        if(key==lastPic||!seen.Add(key))throw new Exception("Repeated "+key);
                        lastPic=key;Shot(roomType+"-"+key);
                        var spin=panel.GetNode<Sprite2D>("Orbit").Rotation;
                        await Wait(.12);
                        if(panel.Texture.ResourceName!=key||spin==panel.GetNode<Sprite2D>("Orbit").Rotation)throw new Exception("Daily animation");
                        if(roomType==RoomType.Shop && i==0){
                            // Leave while visible. The next hover must reopen this same panel.
                            point=away;Move();
                            var parent=actor.GetParent();
                            var container=new Node2D();parent.AddChild(container);
                            actor.Reparent(container);
                            if(panel.Visible)throw new Exception("Daily hover survived tree exit");
                            actor.Reparent(parent);container.QueueFree();
                            center=hit.GetGlobalTransformWithCanvas()*(hit.Size*.5f);
                        }
                        if(roomType==RoomType.Shop && i==7)break;
                        point=away;Move();await Wait(.38);
                        if(panel.Visible)throw new Exception("Daily stuck");
                    }
                    if(roomType==RoomType.Shop){
                        point=center;Move();await Wait(.5);
                        var goods=MegaCrit.Sts2.Core.Nodes.Rooms.NMerchantRoom.Instance!.Inventory;
                        goods.Open();await Wait(.8);Shot("inventory");
                        if(!goods.IsOpen||panel.Visible)throw new Exception("Inventory overlap");
                        point=away;Move();goods.Close();await Wait(.7);
                    }
                    tree.ProcessFrame-=Move;
                    GD.Print("[test] daily verified ",roomType);
                }
                GD.Print("[test] daily passed");
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_ROOMS")=="1"){
                async Task Record(string key,int count){
                    using var stamps=new StreamWriter(Path.Combine(path,key+".times"));
                    for(int i=0;i<count;i++){
                        await Wait(.04);
                        stamps.WriteLine(Time.GetTicksMsec());
                        using var im=tree.Root.GetTexture().GetImage();
                        im.SaveJpg(Path.Combine(path,$"{key}{i:D3}.jpg"),.96f);
                    }
                }
                Node2D Rig(string key){
                    var node=tree.Root.FindChildren("*","SpineSprite",true,false).OfType<Node2D>()
                        .FirstOrDefault(x=>x.HasMeta("gpt_room")&&x.GetMeta("gpt_room").AsString()==key);
                    return node??throw new Exception("No replacement "+key);
                }
                await RunManager.Instance.EnterRoomDebug(RoomType.Shop);
                await Wait(2);NModalContainer.Instance?.Clear();await Wait(.6);
                Shot("shop");var merchant=Rig("shop");
                if(!Mathf.IsEqualApprox(Mathf.Abs(merchant.Scale.X),.306f) || !Mathf.IsEqualApprox(merchant.Scale.Y,.306f))
                    throw new Exception("Shop scale");
                await Record("shop",65);
                var shopper=(NMerchantCharacter)merchant.GetParent();
                var previousParent=shopper.GetParent();
                var container=new Node2D();previousParent.AddChild(container);
                shopper.PlayAnimation("die");shopper.Reparent(container);
                await Wait(1.6);Shot("shop-end");
                shopper.Reparent(previousParent);container.QueueFree();
                await RunManager.Instance.EnterRoomDebug(RoomType.RestSite);
                await Wait(2);NModalContainer.Instance?.Clear();await Wait(.6);
                Shot("rest");var seat=Rig("rest");
                if(!Mathf.IsEqualApprox(seat.Scale.Y,.9f))throw new Exception("Rest scale");
                var room=(NRestSiteCharacter)seat.GetParent();
                var anim=seat.Call("get_animation_state").AsGodotObject();
                await Record("rest",110);
                foreach(var key in new[]{"overgrowth_loop","hive_loop","glory_loop"}){
                    anim.Call("set_animation",key,true,0);await Wait(.5);Shot(key);
                }
                room.FlipX();await Wait(.25);Shot("mirror");room.FlipX();
                room.HideFlameGlow();await Wait(.5);Shot("off");
                var panel=new CanvasLayer{Layer=120};tree.Root.AddChild(panel);
                var size=tree.Root.GetVisibleRect().Size;
                panel.AddChild(new ColorRect{Size=size,Color=new Color(.14f,.12f,.18f)});
                var views=new List<NHandImage>();
                for(int i=0;i<4;i++){
                    var handView=NHandImage.Create(player,i);
                    panel.AddChild(handView);handView.SetProcess(false);
                    handView.Rotation=0;handView.Scale=Vector2.One*(size.Y/1140);
                    handView.Position=new Vector2(size.X*(i+.5f)/4,30);
                    views.Add(handView);
                    if(i>0){handView.SetIsInFight(true);handView.DoFightMove((RelicPickingFightMove)(i-1),.8f);}
                }
                await Wait(1.2);Shot("hands");
                var textures=views.Select(v=>v.GetNode<TextureRect>("TextureRect").Texture).ToArray();
                if(textures.Distinct().Count()!=4||textures.Any(t=>t is not ImageTexture||t.GetWidth()!=424))
                    throw new Exception("Hand texture mismatch");
                foreach(var (texture,key) in textures.Zip(new[]{"point","rock","paper","scissors"})){
                    using var expectedHand=new Image();
                    using var actual=texture.GetImage();
                    var bytes=Godot.FileAccess.GetFileAsBytes($"{SkinSettings.ActorRoot}hands/{key}.sheet");
                    if(expectedHand.LoadPngFromBuffer(bytes)!=Error.Ok || !actual.GetData().SequenceEqual(expectedHand.GetData()))
                        throw new Exception($"Wrong hand texture: {key}");
                }
                views[0].SetSkipped();
                if(views[0].GetNode<TextureRect>("TextureRect").Texture!=textures[1])throw new Exception("Skip hand");
                foreach(var other in views.Skip(1))other.Hide();
                var grab=views[0];grab.Scale=Vector2.One;grab.Position=new Vector2(size.X/2,100);
                grab.SetPointingPosition(grab.Position);
                var holder=GD.Load<PackedScene>("res://scenes/ui/treasure_relic_holder.tscn").Instantiate<NTreasureRoomRelicHolder>();
                panel.AddChild(holder);
                holder.Initialize(ModelDb.Relic<MegaCrit.Sts2.Core.Models.Relics.Anchor>().ToMutable(),player.RunState);
                holder.Position=size/2-holder.Size/2;await Wait(.6);
                var grabbing=grab.GrabRelic(holder);
                if(grab.GetNode<TextureRect>("TextureRect").Texture!=textures[2])throw new Exception("Open hand");
                await grabbing;await Wait(.15);Shot("grab");
                if(holder.GetParent()!=grab||grab.GetNode<TextureRect>("TextureRect").Texture!=textures[1])
                    throw new Exception("Grab hand");
                panel.QueueFree();GD.Print("[test] rooms passed");
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            GD.Print("[test] entering monster room");
            bool crab=System.Environment.GetEnvironmentVariable("GPT_REGENT_CRAB")=="1";
            var encounter=crab?ModelDb.Encounter<KaiserCrabBoss>().ToMutable():ModelDb.Encounter<BowlbugsWeak>().ToMutable();
            encounter.DebugSetRng(42);
            bool checkUi=System.Environment.GetEnvironmentVariable("GPT_REGENT_UI")=="1";
            if(checkUi){
                var mapStart=RunManager.Instance.DebugOnlyGetState()!.Map.StartingMapPoint;
                await RunManager.Instance.EnterMapCoordDebug(mapStart.Children.First().coord,RoomType.Monster,model:encounter);
            }else await RunManager.Instance.EnterRoomDebug(encounter.RoomType,model:encounter);
            await Wait(4);
            Shot("battle");
            if(settingsMode is "visuals" or "stock"){
                bool custom=settingsMode=="visuals";
                var ui=MegaCrit.Sts2.Core.Nodes.Rooms.NCombatRoom.Instance!.Ui;
                if(ui.ExhaustPile.HasNode("Icon/GPTRing")!=custom ||
                   (ui.EnergyCounterContainer.FindChild("GPTCounters",true,false)!=null)!=custom ||
                   string.IsNullOrEmpty(ui.DrawPile.GetNode<TextureRect>("Icon").Texture.ResourcePath)!=custom ||
                   string.IsNullOrEmpty(ui.DiscardPile.GetNode<TextureRect>("Icon").Texture.ResourcePath)!=custom ||
                   string.IsNullOrEmpty(ui.EndTurnButton.GetNode<TextureRect>("Visuals/Image").Texture.ResourcePath)!=custom)
                    throw new Exception("Combat UI mismatch");
                var card=ui.Hand.FindChildren("*","",true,false).OfType<NCard>()
                    .First(c=>c.Model?.VisualCardPool is MegaCrit.Sts2.Core.Models.CardPools.RegentCardPool);
                var artwork=card.Model!.Portrait;
                void VerifyFrame(bool enabled){
                    if((card.GetNode<TextureRect>("%Frame").Material!=card.Model!.FrameMaterial)!=enabled ||
                       (card.GetNode<TextureRect>("%EnergyIcon").Texture!=card.Model.EnergyIcon)!=enabled ||
                       string.IsNullOrEmpty(card.GetNode<TextureRect>("%StarIcon").Texture.ResourcePath)!=enabled ||
                       artwork==null || card.Model.Portrait!=artwork)
                        throw new Exception("Card frame or portrait mismatch");
                }
                VerifyFrame(custom);
                foreach(bool enabled in new[]{!custom,custom}){
                    Switch("cardFrames",enabled);
                    card.Call("Reload");
                    VerifyFrame(enabled);
                }
                GD.Print("[test] visuals passed ",settingsMode);
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            if(checkUi){
                var map=MegaCrit.Sts2.Core.Nodes.Screens.Map.NMapScreen.Instance!;
                map.Open(true);
                // Let the first-act title fade before checking the marker on parchment.
                await Wait(7);
                Shot("map");
                var marker=map.GetNode<TextureRect>("TheMap/MapMarker");
                if(!map.IsOpen || !marker.IsVisibleInTree() || marker.Texture==null)
                    throw new Exception("Missing map marker");
                GD.Print("[test] UI passed ",marker.Texture.ResourcePath," ",marker.GlobalPosition);
                map.Close(false);
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            GD.Print("[test] combat modal ",NModalContainer.Instance?.OpenModal?.GetType().Name);
            var combat=CombatManager.Instance.DebugOnlyGetState()!;
            GD.Print("[test] hand ",string.Join(",",player.PlayerCombatState!.Hand.Cards.Select(c=>c.Id.Entry)));
            var hero=player.Creature;
            var layer=tree.Root.FindChild("GPTRegent",true,false) ?? throw new Exception("Skin missing");
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_STORAGE")=="1")
                await BattleEffects.CheckStorage(tree);
            var body=layer.GetNode<Node2D>("Body");
            var combatArt=layer.GetNodeOrNull<Node2D>("C1Bones")??body;
#if LORD_LOCAL
            if(!SkinSettings.Alternate)combatArt=layer.GetNode<Node2D>("LordBones");
#endif
            var action=layer.GetNode<Sprite2D>("Action");
            var orb=layer.GetNode<Sprite2D>("Orrery");
#if GPU_ACTORS
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_PIXELS")=="1"){
                await ActorGpu.CheckPixels(tree,path);
                await NGame.Instance.ReturnToMainMenu();
                NGame.Instance.Quit();return;
            }
#endif
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_PERF")=="1"){
                await CombatPerf.Run(tree,path,player,(Node2D)layer);
                await NGame.Instance.ReturnToMainMenu();
                NGame.Instance.Quit();return;
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_BUBBLE")=="1"){
                var panel=(Sprite2D)tree.Root.FindChild("RegentHover",true,false)!;
                var view=panel.GetViewport();
                var away=new Vector2(15,100);
                var cursor=away;
                void Push()=>view.PushInput(new InputEventMouseMotion{Position=cursor,GlobalPosition=cursor},true);
                tree.ProcessFrame+=Push;
                var handTypes=new[]{typeof(DecisionsDecisions),typeof(Arsenal),typeof(BundleOfJoy)};
                await CardPileCmd.RemoveFromCombat(player.PlayerCombatState!.Hand.Cards.ToList());
                foreach(var type in handTypes)
                    await CardPileCmd.Add(combat.CreateCard(ModelDb.GetById<CardModel>(ModelDb.GetId(type)),player),PileType.Hand);
                await Wait(1);
                var points=handTypes.Select(type=>{
                    var box=tree.Root.FindChildren("*","",true,false)
                        .OfType<MegaCrit.Sts2.Core.Nodes.Cards.Holders.NHandCardHolder>()
                        .First(h=>h.IsVisibleInTree() && h.CardModel?.GetType()==type).Hitbox;
                    var point=box.GetGlobalTransformWithCanvas()*(box.Size*.5f);
                    point.Y=view.GetVisibleRect().Size.Y*.94f;
                    return point;
                }).ToArray();
                var portrait=body.GetGlobalTransformWithCanvas().Origin-new Vector2(0,view.GetVisibleRect().Size.Y*.13f);
                int bubbleFrame=0;
                using(var trace=new StreamWriter(Path.Combine(path,"bubble.tsv"))){
                    async Task Hold(Vector2 at,int count,string expected,bool continuous=false){
                        cursor=at;Push();
                        for(int tick=0;tick<count;tick++){
                            await tree.ToSignal(RenderingServer.Singleton,RenderingServer.SignalName.FramePostDraw);
                            using var pic=tree.Root.GetTexture().GetImage();
                            if(pic.SaveJpg(Path.Combine(path,$"bubble-{bubbleFrame:D4}.jpg"),.96f)!=Error.Ok)throw new IOException("bubble capture");
                            var scale=panel.GetGlobalTransformWithCanvas().X.Length();
                            string shown=panel.Visible?panel.Texture.ResourceName:"hidden";
                            trace.WriteLine(FormattableString.Invariant($"{bubbleFrame++}\t{shown}\t{scale}\t{panel.Modulate.A}\t{at.X}\t{at.Y}"));
                            if(continuous && (!panel.Visible || panel.Modulate.A<.999f))throw new Exception("Bubble interrupted");
                        }
                        if((panel.Visible?panel.Texture.ResourceName:"hidden")!=expected)throw new Exception("Bubble expected "+expected+" at "+at+" over "+view.GuiGetHoveredControl()?.GetPath());
                    }
                    await Hold(away,24,"hidden");
                    await Hold(points[0],75,"ponder");
                    await Hold(points[1],60,"smug",true);
                    await Hold(points[2],60,"joy",true);
                    await Hold(away,32,"hidden");
                    await Hold(points[1],53,"smug");
                    await Hold(points[0],12,"ponder",true);
                    await Hold(points[1],12,"smug",true);
                    await Hold(points[2],28,"joy",true);
                    await Hold(away,30,"hidden");
                    await Hold(portrait,84,"hp-0");
                    await Hold(away,32,"hidden");
                }
                tree.ProcessFrame-=Push;
                GD.Print("[test] bubble passed ",bubbleFrame);
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_CARD_HOVER")=="1"){
                var face=(Sprite2D)tree.Root.FindChild("RegentHover",true,false)!;
                var view=face.GetViewport();
                var away=new Vector2(15,100);
                var point=away;
                void Move()=>view.PushInput(new InputEventMouseMotion{Position=point,GlobalPosition=point},true);
                tree.ProcessFrame+=Move;
                var cases=new Dictionary<Type,string>(HoverFace.Cards);
                if(cases.Count!=26)throw new Exception("Card count");
                cases.Add(typeof(Begone),"");
                cases.Add(typeof(StrikeRegent),"");
                foreach(var batch in cases.Chunk(4)){
                    await CardPileCmd.RemoveFromCombat(player.PlayerCombatState!.Hand.Cards.ToList());
                    foreach(var pair in batch)
                        await CardPileCmd.Add(combat.CreateCard(ModelDb.GetById<CardModel>(ModelDb.GetId(pair.Key)),player),PileType.Hand);
                    await Wait(.85);
                    foreach(var pair in batch){
                        var holder=tree.Root.FindChildren("*","",true,false)
                            .OfType<MegaCrit.Sts2.Core.Nodes.Cards.Holders.NHandCardHolder>()
                            .First(h=>h.IsVisibleInTree() && h.CardModel?.GetType()==pair.Key);
                        var box=holder.Hitbox;
                        point=box.GetGlobalTransformWithCanvas()*(box.Size*.5f);
                        point.Y=view.GetVisibleRect().Size.Y*.94f;
                        Move();await Wait(.55);
                        if((face.Visible?face.Texture?.ResourceName:"")!=pair.Value){
                            point=away;Move();await Wait(.5);
                            point=box.GetGlobalTransformWithCanvas()*(box.Size*.5f);
                            Move();await Wait(.6);
                        }
                        Shot(pair.Key.Name);
                        GD.Print("[test] card hover ",pair.Key.Name," ",face.Visible?face.Texture?.ResourceName:"hidden"," ",view.GuiGetHoveredControl()?.GetPath());
                        if((face.Visible?face.Texture?.ResourceName:"")!=pair.Value)throw new Exception("Wrong face "+pair.Key);
                    }
                    point=away;Move();await Wait(.6);
                    if(face.Visible)throw new Exception("Card hover stuck");
                }
                tree.ProcessFrame-=Move;
                GD.Print("[test] card hover passed");
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_HOVER")=="1"){
                var face=(Sprite2D)tree.Root.FindChild("RegentHover",true,false)!;
                var orbit=face.GetNode<Sprite2D>("Orbit");
                var view=face.GetViewport();
                void Move(Vector2 point)=>view.PushInput(new InputEventMouseMotion{Position=point,GlobalPosition=point},true);
                var pos=body.GetGlobalTransformWithCanvas().Origin-new Vector2(0,view.GetVisibleRect().Size.Y*.13f);
                // Keep synthetic hover active even if the desktop pointer moves.
                var targetPoint=pos;
                void Hover()=>Move(targetPoint);
                tree.ProcessFrame+=Hover;
                await Wait(.55);
                GD.Print("[test] hover ",pos," mouse ",view.GetMousePosition()," gui ",view.GuiGetHoveredControl()?.GetPath());
                float angle=orbit.Rotation;
                for(int i=0;i<4;i++){
                    await CreatureCmd.SetCurrentHp(hero,new[]{75,50,30,12}[i]);
                    await Wait(.55);Shot("hover"+i);
                    if(!face.Visible||face.Texture?.ResourceName!="hp-"+i)throw new Exception("Hover tier "+i);
                }
                if(orbit.Rotation==angle)throw new Exception("Orbit stationary");
                targetPoint=new Vector2(15,100);await Wait(.4);Shot("leave");
                tree.ProcessFrame-=Hover;
                if(face.Visible)throw new Exception("Hover stuck");
                GD.Print("[test] hover passed");
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_SHRINK")=="1"){
                var foes=combat.HittableEnemies.ToArray();
                var ctx=new ThrowingPlayerChoiceContext();
                foreach(var enemy in foes){
                    await CreatureCmd.SetMaxHp(enemy,900);await CreatureCmd.SetCurrentHp(enemy,900);
                }
                await PlayerCmd.GainEnergy(50,player);await PlayerCmd.GainStars(50,player);
                var baseline=new Dictionary<Type,Transform2D>();
                var normalBody=body.GlobalTransform.Y.Length();
                MegaCrit.Sts2.Core.Nodes.Rooms.NCombatRoom.Instance!.Ui.PlayContainer.Modulate=Colors.Transparent;
                async Task Probe<T>(string mode) where T:CardModel{
                    foreach(var debris in player.PlayerCombatState!.Hand.Cards.OfType<Debris>().ToArray())
                        await CardPileCmd.Add(debris,PileType.Discard);
                    var card=combat.CreateCard<T>(player);
                    await CardPileCmd.Add(card,PileType.Hand);
                    int hp=foes[0].CurrentHp;
                    if(!card.TryManualPlay(card is CrashLanding?null:foes[0]))throw new Exception("Rejected "+card.Id);
                    bool breath=card is Hegemony;
                    int captured=0;
                    for(int tick=0;tick<150;tick++){
                        await Wait(.025);
                        var field=layer.FindChild(breath?"BreathField":"LandingField",true,false);
                        if(field==null){if(captured>0)break;continue;}
                        int frame=field.GetMeta("frame").AsInt32();
                        if(captured<2 && frame>=(captured==0?10:breath?32:41)){
                            // Compare in encounter space so screen shake cannot move the baseline.
                            var visual=layer.GetParent<Node2D>();
                            var tr=visual.Transform*visual.GlobalTransform.AffineInverse()*field.GetParent<Node2D>().GlobalTransform;
                            if(mode=="normal")baseline[typeof(T)]=tr;
                            var reference=baseline[typeof(T)];
                            if(tr.X.DistanceTo(reference.X)>.001f||tr.Y.DistanceTo(reference.Y)>.001f||
                               tr.Origin.DistanceTo(reference.Origin)>.1f)
                                throw new Exception($"Dragon transform changed {mode} {typeof(T).Name} {tr} vs {reference}");
                            float expectedSize=normalBody*(mode is "hero" or "both" ? .5f : 1f);
                            if(!Mathf.IsEqualApprox(body.GlobalTransform.Y.Length(),expectedSize))
                                throw new Exception("Human scale changed "+mode);
                            Shot($"{mode}-{typeof(T).Name}-{captured++}");
                        }
                    }
                    await Wait(.3);
                    GD.Print($"[test] shrink {mode} {typeof(T).Name} hp={hp}->{foes[0].CurrentHp} frames={captured}");
                    if(captured!=2||foes[0].CurrentHp>=hp||combatArt.Modulate.A!=1||orb.Modulate.A!=1)
                        throw new Exception("Shrink hit, capture or recovery failed");
                }
                foreach(string mode in new[]{"normal","enemy","both","hero"}){
                    if(mode=="enemy")foreach(var enemy in foes)await PowerCmd.Apply<ShrinkPower>(ctx,enemy,3,hero,null);
                    if(mode=="both")await PowerCmd.Apply<ShrinkPower>(ctx,hero,-1,foes[0],null);
                    if(mode=="hero")foreach(var enemy in foes)await PowerCmd.Remove<ShrinkPower>(enemy);
                    await Wait(1);Shot(mode);
                    await Probe<KnockoutBlow>(mode);await Probe<CrashLanding>(mode);await Probe<Hegemony>(mode);
                }
                await PowerCmd.Remove<ShrinkPower>(hero);await Wait(1);Shot("restored");
                GD.Print("[test] shrink passed");
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            if(crab){
                NModalContainer.Instance?.Clear();
                foreach(int side in new[]{-1,1}){
                    var foe=combat.HittableEnemies.First(c=>side<0?c.HasPower<BackAttackLeftPower>():c.HasPower<BackAttackRightPower>());
                    var strike=combat.CreateCard<StrikeRegent>(player);
                    await CardPileCmd.Add(strike,PileType.Hand);
                    int hp=foe.CurrentHp;
                    if(!strike.TryManualPlay(foe))throw new Exception("Crab strike rejected");
                    await Wait(.35);Shot("attack"+side);
                    await Wait(2);Shot("idle"+side);
                    if(foe.CurrentHp>=hp || Math.Sign(body.GlobalTransform.X.X)!=side ||
                       Math.Sign(orb.GlobalPosition.X-((Node2D)layer).GlobalPosition.X)!=side)
                        throw new Exception("Crab facing or hit mismatch "+side);
                }
                GD.Print("[test] crab passed");
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            var state=body.Call("get_animation_state").AsGodotObject();
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_FILTER")=="1"){
                var track=state.Call("get_current",0).AsGodotObject();
                track.Call("set_time_scale",0f);
                var palm=body.Call("get_skeleton").AsGodotObject().Call("find_bone","orb_anchor").AsGodotObject();
                async Task Capture(string file){
                    await tree.ToSignal(RenderingServer.Singleton,RenderingServer.SignalName.FramePostDraw);
                    using var screen=tree.Root.GetTexture().GetImage();
                    using var crop=screen.GetRegion(new Rect2I(220,260,200,232));
                    if(crop.SavePng(Path.Combine(path,file+".png"))!=Error.Ok)throw new IOException(file);
                }
                // Same atlas, camera and animation samples for each filter.
                var original=body.Call("get_normal_material");
                foreach(var mode in new[]{"A","B","C"}){
                    body.TextureFilter=mode=="B"?CanvasItem.TextureFilterEnum.Linear:CanvasItem.TextureFilterEnum.LinearWithMipmaps;
                    if(mode=="C")body.Call("set_normal_material",Skin.Detail);
                    foreach(var clip in new[]{"power","guard"}){
                        body.Hide();orb.Hide();action.Show();
                        for(int i=10;i>0;i--){
                            await tree.ToSignal(tree,SceneTree.SignalName.ProcessFrame);
                            Motions.Sample(action,clip,Motions.Duration(clip)-i*.04f);
                            await Capture($"{mode}-{clip}-lead-{10-i:D3}");
                        }
                        action.Hide();body.Show();orb.Show();
                        for(int i=0;i<(clip=="power"?100:40);i++){
                            await tree.ToSignal(tree,SceneTree.SignalName.ProcessFrame);
                            float t=.8f+Motions.Duration(clip)+i*.04f;
                            track.Call("set_track_time",8+t);
                            body.Call("update_skeleton",0f);
                            Motions.Sample(orb,"orb",t);
                            orb.Position=new Vector2(palm.Call("get_world_x").AsSingle(),-Math.Abs(palm.Call("get_world_y").AsSingle()))*.205f+
                                new Vector2(0,-32.53f+1.29f*MathF.Sin(t*MathF.PI/2));
                            await Capture($"{mode}-{clip}-{i:D3}");
                        }
                    }
                }
                body.Call("set_normal_material",original);
                GD.Print("[test] filter passed");
                await NGame.Instance.ReturnToMainMenu();
                NGame.Instance.Quit();
                return;
            }
            var expected=new[]{"attack","guard","skill","power","sweep","command","dispatch"};
            var shown=new HashSet<string>();
            var hand=player.PlayerCombatState!.Hand;
            async Task Add<T>() where T:CardModel =>
                await CardPileCmd.AddGeneratedCardToCombat(combat.CreateCard<T>(player),PileType.Hand,player);
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_EXECUTION") is string proof){
                var audit=new HarmonyLib.Harmony("gpt.regent.test.audio");
                var logSound=new HarmonyLib.HarmonyMethod(typeof(CombatTest),nameof(LogSound)){priority=HarmonyLib.Priority.Last};
                audit.Patch(HarmonyLib.AccessTools.Method(typeof(MegaCrit.Sts2.Core.Nodes.Audio.NAudioManager),"PlayOneShot",
                    new[]{typeof(string),typeof(Dictionary<string,float>),typeof(float)}),prefix:logSound);
                audit.Patch(HarmonyLib.AccessTools.Method(typeof(MegaCrit.Sts2.Core.Audio.Debug.NDebugAudioManager),"Play"),prefix:logSound);
                var foes=combat.HittableEnemies.ToArray();
                var primary=foes[0];
                var victim=foes[1];
                await CreatureCmd.SetCurrentHp(primary,1);
                bool targeted=proof is "single" or "comet";
                bool skip=targeted || proof=="impact";
                bool record=proof is "record" or "impact";
                await CreatureCmd.SetCurrentHp(victim,proof=="single"?7:10);
                if(!hand.Cards.OfType<StrikeRegent>().Any())await Add<StrikeRegent>();
                int presentations=0;
                bool lord=SkinSettings.LordFilm(null);
                string filmName=lord?"LordExecution":"AstraExecution";
                int hpAtStart=0;
                Node? filmNode=null;
                var draws=new List<(ulong Time,int Frame)>(4000);
                void SampleDraw(){
                    var n=GodotObject.IsInstanceValid(filmNode)?filmNode!.Get("current").AsInt32():-1;
                    draws.Add((Time.GetTicksUsec(),n));
                }
                void Seen(Node n){
                    if(n.Name!=filmName)return;
                    presentations++;hpAtStart=victim.CurrentHp;filmNode=n;
                    monitoring=true;
                    n.TreeExited+=()=>monitoring=false;
                }
                tree.NodeAdded+=Seen;
                if(!hand.Cards.OfType<StrikeRegent>().First().TryManualPlay(primary))throw new Exception("Strike rejected");
                await Wait(2.3);
                Shot("one-left");
                if(presentations!=0 || primary.IsAlive || !victim.IsAlive)throw new Exception("Premature execution");
                CardModel finisher;
                if(proof=="single"){
                    await CreatureCmd.GainBlock(victim,3,ValueProp.Unpowered,null);
                    await Add<StrikeRegent>();
                    var near=hand.Cards.OfType<StrikeRegent>().First();
                    CardCmd.Upgrade(near);
                    int prior=BattleEffects.Events.Count;
                    if(!near.TryManualPlay(victim))throw new Exception("Near miss rejected");
                    await Wait(2.3);
                    Shot("one-hp");
                    if(victim.CurrentHp!=1 || presentations!=0 || !BattleEffects.Events.Skip(prior).Any(e=>e.Name=="launch"))
                        throw new Exception("Near miss should play normal FX and leave 1 HP");
                    GD.Print("[test] ordinary FX at 7 HP + 3 block, 1 HP left");
                    await Add<StrikeRegent>();finisher=hand.Cards.OfType<StrikeRegent>().First();
                }else if(proof=="comet"){
                    await PlayerCmd.GainStars(5,player);
                    await Add<Comet>();finisher=hand.Cards.OfType<Comet>().First();
                }else{
                    await PlayerCmd.GainStars(7,player);
                    await Add<SevenStars>();finisher=hand.Cards.OfType<SevenStars>().First();
                }
                CardCmd.Upgrade(finisher);
                var title=finisher.Title;
                await Wait(.5);
                int effectsBefore=BattleEffects.Events.Count;
                var music=Execution.MusicBus??throw new Exception("Missing music bus");
                float Volume()=>music.Get("volume").AsSingle();
                float before=Volume();
                GD.Print("[test] music before ",before);
                var shots=new List<ulong>();
                var shotDir=Path.Combine(path,"capture");
                using var pendingImages=new System.Collections.Concurrent.BlockingCollection<(int Index,Image Shot)>(6);
                var writer=Task.CompletedTask;
                int capturedFrame=-1;
                ulong nextCapture=0;
                var recorder=new AudioEffectRecord();
                int mixBus=AudioServer.GetBusIndex("Master");
                int effectIndex=AudioServer.GetBusEffectCount(mixBus);
                void Record(){
                    var now=Time.GetTicksUsec();
                    int f=GodotObject.IsInstanceValid(filmNode)?filmNode!.Get("current").AsInt32():-1;
                    if(f>=0){
                        var phase=filmNode!.Get("departure").AsGodotObject().Get("phase").AsDouble();
                        if(phase>=0)f=1000+(int)phase;
                    }
                    if(f>=0 ? f==capturedFrame : now<nextCapture)return;
                    var shot=tree.Root.GetTexture().GetImage();
                    if(!pendingImages.TryAdd((shots.Count,shot))){shot.Dispose();return;}
                    capturedFrame=f;
                    nextCapture=f>=0 || nextCapture+80000<now ? now+41667 : nextCapture+41667;
                    shots.Add(now);
                }
                RenderingServer.FramePostDraw+=SampleDraw;
                if(record){
                    AudioServer.AddBusEffect(mixBus,recorder);
                    recorder.SetRecordingActive(true);
                    Directory.CreateDirectory(shotDir);
                    writer=Task.Run(()=>{
                        foreach(var (index,shot) in pendingImages.GetConsumingEnumerable()){
                            using(shot)File.WriteAllBytes(Path.Combine(shotDir,$"{index:0000}.jpg"),shot.SaveJpgToBuffer(.96f));
                        }
                    });
                    RenderingServer.FramePostDraw+=Record;
                }
                await Wait(.6);
                if(proof=="thorns"){
                    var ctx=new ThrowingPlayerChoiceContext();
                    await PowerCmd.Apply<ThornsPower>(ctx,hero,15,hero,null);
                    await CreatureCmd.Damage(ctx,hero,1,ValueProp.Move,victim);
                }else if(proof=="autoplay"){
                    await CardCmd.AutoPlay(new ThrowingPlayerChoiceContext(),finisher,null);
                }else if(!finisher.TryManualPlay(targeted?victim:null))throw new Exception("Finisher rejected");
                Node? Movie()=>tree.Root.GetNodeOrNull<Node>(filmName);
                if(proof is "below" or "never" or "autoplay" or "thorns"){
                    // Direct test commands bypass the action queue's normal end-of-action victory check.
                    if(proof is "autoplay" or "thorns")await CombatManager.Instance.CheckWinCondition();
                    for(int i=0;i<200 && CombatManager.Instance.IsInProgress;i++)await Wait(.05);
                    await Wait(.6);
                    RenderingServer.FramePostDraw-=SampleDraw;
                    tree.NodeAdded-=Seen;
                    if(victim.IsAlive || CombatManager.Instance.IsInProgress || presentations!=0 || Movie()!=null)
                        throw new Exception($"Expected ordinary victory for {proof}: hp={victim.CurrentHp} inCombat={CombatManager.Instance.IsInProgress} films={presentations}");
                    if(proof!="thorns" && !BattleEffects.Events.Skip(effectsBefore).Any(e=>e.Name.StartsWith("seven ")))
                        throw new Exception("Missing normal Seven Stars effects");
                    GD.Print("[test] execution passed ",proof," ordinary victory");
                    await NGame.Instance.ReturnToMainMenu();
                    NGame.Instance.Quit();
                    return;
                }
                for(int i=0;i<160 && Movie()==null;i++)await Wait(.05);
                var show=Movie()??throw new Exception("No execution");
                using var gameProcess=System.Diagnostics.Process.GetCurrentProcess();
                var startCpu=gameProcess.TotalProcessorTime;
                var startWall=Time.GetTicksUsec();
                await Wait(.055);
                var echo=show.Get("departure").AsGodotObject();
                var score=echo.Get("score").As<AudioStreamPlayer>();
                var answer=echo.Get("answer").As<AudioStreamPlayer>();
                double Phase()=>echo.Get("phase").AsDouble();
                GD.Print("[test] audio bus ",score.Bus," gain ",AudioServer.GetBusVolumeDb(AudioServer.GetBusIndex(score.Bus))," dB, master ",AudioServer.GetBusVolumeDb(mixBus));
                if(!score.Playing || score.Bus!="SFX" || answer.Bus!="SFX")throw new Exception("Execution audio did not start on SFX");
                GD.Print("[test] start hp=",hpAtStart," music during ",Volume());
                if(hpAtStart!=(proof=="single"?1:10) || Volume()!=0)throw new Exception("Late film or audible BGM");
                bool marquee=lord && Execution.LordIntro==243;
                foreach(int f in proof=="impact"?new[]{marquee?182:lord?326:184}:targeted?new[]{5,26,55}:marquee?
                    new[]{1,10,19,27,45,55,125,154,156,158,165,168,173,179,190,199,211,232,243,275,338,361,465,531}:lord?
                    new[]{1,4,6,10,16,30,76,125,189,244,267,302,305,315,320,333,342,374,399,424,465,531}:
                    new[]{3,9,16,31,80,126,159,165,169,174,182,191,201,209,248,265,308}){
                    for(int i=0;i<5000&&Movie()!=null&&show.Get("current").AsInt32()<f;i++)
                        await tree.ToSignal(tree,SceneTree.SignalName.ProcessFrame);
                    if(Movie()==null || show.Get("current").AsInt32()<f)throw new Exception("Film ended or stalled at "+f);
                    if(!record && proof!="profile" && proof!="auto")Shot("execution-"+show.Get("current").AsInt32().ToString("000"));
                }
                if(proof=="profile"){
                    gameProcess.Refresh();
                    GD.Print("[test] film wall_ms=",(Time.GetTicksUsec()-startWall)/1000,
                        " cpu_ms=",(gameProcess.TotalProcessorTime-startCpu).TotalMilliseconds,
                        " working_MiB=",gameProcess.WorkingSet64/1048576);
                }
                var panel=show.Get("panel").AsGodotObject();
                if(BattleEffects.Events.Skip(effectsBefore).Any(e=>e.Name.StartsWith("seven ")||e.Name=="launch"||e.Name.StartsWith("play ")||e.Name.Contains("missile")))
                    throw new Exception("Finisher played normal FX");
                if(Volume()!=0)throw new Exception("Music returned during film");
                var totals=panel.Get("result").AsGodotArray();
                int expectedDamage=proof switch{"single"=>9,"comet"=>44,_=>14};
                if(totals[0].AsString()!=title||totals[2].AsInt32()!=expectedDamage||
                    totals[3].AsInt32()!=(targeted?1:2)||totals[4].AsInt32()!=expectedDamage-hpAtStart||
                    totals[5].AsInt32()!=1||victim.IsAlive||presentations!=1)
                    throw new Exception("Execution stats mismatch "+totals);
                if(skip){
                    tree.Root.PushInput(new InputEventKey{Keycode=Key.Escape,Pressed=true},true);
                    tree.Root.PushInput(new InputEventKey{Keycode=Key.Escape,Pressed=false},true);
                }else{
                    var view=tree.Root.GetVisibleRect().Size;
                    tree.Root.PushInput(new InputEventMouseMotion{Position=view*(marquee?new Vector2(.856f,.474f):new Vector2(lord?.156f:.85f,.30f))},true);
                    await Wait(.45);if(!record && proof!="profile" && proof!="auto")Shot("inspect");
                    if(panel.Get("zoom").AsDouble()<.95)throw new Exception("Card did not enlarge");
                    if(score.Playing)throw new Exception("Score replayed on loop");
                    if(proof=="auto"){
                        for(int i=0;i<220 && Phase()<0;i++)await Wait(.05);
                        if(show.Get("elapsed").AsDouble()<(lord?30:22))throw new Exception("Early timeout");
                    }else{
                        var click=panel.Get("center").AsVector2()*view/new Vector2(1280,720);
                        foreach(bool down in new[]{true,false})tree.Root.PushInput(new InputEventMouseButton{Position=click,ButtonIndex=MouseButton.Left,Pressed=down},true);
                    }
                }
                for(int i=0;i<20 && Phase()<0;i++)await tree.ToSignal(tree,SceneTree.SignalName.ProcessFrame);
                if(Phase()<0 || !answer.Playing || echo.Get("has_card").AsBool()==skip)throw new Exception("Missing exit or wrong card origin");
                GD.Print("[test] departure ",show.Get("elapsed")," origin ",echo.Get("focus")," at ",Time.GetTicksUsec());
                foreach(bool down in new[]{true,false})tree.Root.PushInput(new InputEventKey{Keycode=Key.Escape,Pressed=down},true);
                await Wait(.5);
                if(Phase()<10 || score.Playing || !answer.Playing || echo.Get("begins").AsInt32()!=1 || Volume()!=0 ||
                    show.Get("background").As<ColorRect>().Visible || show.Get("picture").As<Sprite2D>().Visible || panel.Get("visible").AsBool())
                    throw new Exception("Bad handoff under return transition");
                if(proof is "single" or "auto")Shot("return");
                await Wait(1.7);
                RenderingServer.FramePostDraw-=SampleDraw;
                File.WriteAllLines(Path.Combine(path,"draws.csv"),draws.Select(d=>$"{d.Time},{d.Frame}"));
                Shot("rewards");
                tree.NodeAdded-=Seen;
                if(Movie()!=null || presentations!=1 || CombatManager.Instance.IsInProgress)throw new Exception("Execution did not exit");
                if(tree.Root.FindChildren("*","",true,false).OfType<MegaCrit.Sts2.Core.Nodes.Screens.NRewardsScreen>().All(n=>!n.IsVisibleInTree()))
                    throw new Exception("No reward screen");
                var gold=tree.Root.FindChildren("*","",true,false).OfType<MegaCrit.Sts2.Core.Nodes.Rewards.NRewardButton>()
                    .First(b=>b.Reward is MegaCrit.Sts2.Core.Rewards.GoldReward);
                int balance=player.Gold;
                gold.Call("OnRelease");
                await Wait(1.2);Shot("collected");
                if(record){
                    RenderingServer.FramePostDraw-=Record;
                    recorder.SetRecordingActive(false);
                    var mix=recorder.GetRecording();
                    AudioServer.RemoveBusEffect(mixBus,effectIndex);
                    if(mix==null || mix.SaveToWav(Path.Combine(path,"mix.wav"))!=Error.Ok)throw new Exception("Failed to record mix");
                    GD.Print("[test] mix seconds ",mix.GetLength()," capture ",(shots[^1]-shots[0])/1e6," from ",shots[0]);
                    pendingImages.CompleteAdding();
                    await writer;
                    File.WriteAllLines(Path.Combine(path,"capture-us.txt"),shots.Select(t=>(t-shots[0]).ToString()));
                }
                if(player.Gold<=balance)throw new Exception("Gold not collected");
                GD.Print("[test] music restored ",Volume());
                if(leaked!=0)throw new Exception($"Execution leaked {leaked} combat sounds");
                if(!Mathf.IsEqualApprox(Volume(),before))throw new Exception("Music not restored");
                GD.Print("[test] execution passed ",title," ",proof," gold=",player.Gold-balance);
                await NGame.Instance.ReturnToMainMenu();
                NGame.Instance.Quit();
                return;
            }
            bool massTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_MASS")=="1";
            bool voidTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_VOID")=="1";
            bool dustTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_STARDUST")=="1";
            bool lunarTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_LUNAR")=="1";
            bool sevenTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_SEVEN")=="1";
            bool dotTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_DOT")=="1";
            bool bladeTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_BLADE")=="1";
            bool guardTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_GUARD")=="1";
            bool royalTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_ROYAL")=="1";
            bool breathTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_BREATH")=="1";
            bool lanceTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_LANCE")=="1";
            bool hammerTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_HAMMER")=="1";
            bool radiateTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_RADIATE")=="1";
            bool pulseTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_PULSE")=="1";
            bool riftTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_RIFT")=="1";
            bool starTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_STAR")=="1";
            bool landingTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_LANDING")=="1";
            bool rainTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_RAIN")=="1";
            bool meteorTest=System.Environment.GetEnvironmentVariable("GPT_REGENT_METEOR")=="1";
            bool longHits=voidTest&&System.Environment.GetEnvironmentVariable("GPT_REGENT_LONG_HITS")=="1";
            int strikes=0;
            async Task Play<T>(bool target=false,bool other=false) where T:CardModel {
                var card=hand.Cards.OfType<T>().First();
                var victim=target?combat.HittableEnemies.OrderByDescending(c=>c.CurrentHp).Skip(other?1:0).First():null;
                int prior=victim?.CurrentHp??0;
                int before=CombatManager.Instance.History.CardPlaysFinished.Count();
                GD.Print("[test] request ",card.Id.Entry);
                if(!card.TryManualPlay(victim))throw new Exception("Rejected "+card.Id.Entry);
                if(hammerTest&&card is HeirloomHammer){
                    var ui=MegaCrit.Sts2.Core.Nodes.Rooms.NCombatRoom.Instance!.Ui.Hand;
                    for(int i=0;i<100&&!ui.IsInCardSelection&&CombatManager.Instance.History.CardPlaysFinished.Count()==before;i++)await Wait(.05);
                    if(ui.IsInCardSelection){
                        await Wait(.35);
                        var holder=ui.ActiveHolders.First(h=>h.CardNode?.Model is Finesse);
                        ui.Call("SelectCardInSimpleMode",holder);
                        ui.Call("CheckIfSelectionComplete");
                    }
                }
                if(riftTest&&card is PhotonCut){
                    var ui=MegaCrit.Sts2.Core.Nodes.Rooms.NCombatRoom.Instance!.Ui.Hand;
                    for(int i=0;i<100&&!ui.IsInCardSelection;i++)await Wait(.05);
                    if(!ui.IsInCardSelection)throw new Exception("No Photon Cut selection");
                    await Wait(.55);
                    var holder=ui.ActiveHolders.First();
                    var selected=holder.CardNode?.Model??throw new Exception("Missing selected card");
                    ui.Call("SelectCardInSimpleMode",holder);
                    ui.Call("CheckIfSelectionComplete");
                    await Wait(.6);
                    if(player.PlayerCombatState!.DrawPile.Cards.First()!=selected)throw new Exception("Photon top card");
                    GD.Print("[test] rift put back ",selected.Id.Entry);
                }
                for(int i=0;i<(dustTest||longHits?1600:lanceTest?600:100) && CombatManager.Instance.History.CardPlaysFinished.Count()==before;i++)await Wait(.05);
                if(CombatManager.Instance.History.CardPlaysFinished.Count()==before)throw new Exception("Not resolved "+card.Id.Entry);
#if VOID_LORD
                if(voidTest)await Wait(!BattleEffects.InForm(hero)||card is VoidForm?2.1:card.Type==CardType.Attack?.64:1.10);
                else
#endif
                await Wait(2.1);
                if(card is Comet && victim!=null && System.Environment.GetEnvironmentVariable("GPT_REGENT_COMET_ONLY")=="1"){
                    GD.Print($"[test] comet HP {prior} -> {victim.CurrentHp}");
                    if(prior-victim.CurrentHp!=card.DynamicVars.Damage.IntValue || layer.FindChild("MeteorSky",true,false)!=null ||
                       layer.FindChild("MeteorFigure",true,false)!=null)
                        throw new Exception("Comet damage or cleanup");
                }
                if(hammerTest&&victim!=null){
                    GD.Print($"[test] hammer {card.Id.Entry} hp={prior}->{victim.CurrentHp}");
                    if(prior-victim.CurrentHp!=card.DynamicVars.Damage.IntValue||layer.FindChild("HammerSky",true,false)!=null)
                        throw new Exception("Hammer damage or cleanup "+card.Id.Entry);
                }
                if(starTest&&victim!=null){
                    int hits=card is CelestialMight?card.DynamicVars.HitCount.IntValue:1;
                    GD.Print($"[test] star {card.Id.Entry} hp={prior}->{victim.CurrentHp} hits={hits} stars={player.PlayerCombatState!.Stars}");
                    if(prior-victim.CurrentHp!=hits*card.DynamicVars.Damage.IntValue||layer.FindChild("StarSky",true,false)!=null)
                        throw new Exception("Star damage or cleanup "+card.Id.Entry);
                }
                if(meteorTest&&victim!=null){
                    GD.Print("[test] strike HP ",prior," -> ",victim.CurrentHp);
                    if(prior-victim.CurrentHp!=6||layer.FindChild("Meteor",true,false)!=null)throw new Exception("Strike damage or cleanup");
                }
                if(!body.Visible||!orb.Visible||action.Visible)throw new Exception("No return to idle "+card.Id.Entry);
            }
            if(settingsMode!=null){
                bool custom=settingsMode!="off";
                if(settingsMode!="absent"){
                    var panel=(Sprite2D)tree.Root.FindChild("RegentHover",true,false)!;
                    var point=body.GetGlobalTransformWithCanvas().Origin-new Vector2(0,panel.GetViewport().GetVisibleRect().Size.Y*.13f);
                    await VerifyHover(panel,point,SkinSettings.CombatHover,"combat");
                    // Flip during combat. This encounter must keep its original mode.
                    Switch(SkinSettings.Effects,!custom);
                }
                var foes=combat.HittableEnemies.ToArray();
                foreach(var foe in foes){await CreatureCmd.SetMaxHp(foe,200);await CreatureCmd.SetCurrentHp(foe,200);}
                await PlayerCmd.GainStars(7,player);
                await Add<SevenStars>();
                int stock=0;
                void Added(Node n){if(n.SceneFilePath.EndsWith("/vfx_starry_impact.tscn"))stock++;}
                tree.NodeAdded+=Added;
                try{await Play<SevenStars>();}finally{tree.NodeAdded-=Added;}
                int hits=BattleEffects.Events.Count(e=>e.Name.StartsWith("seven contact"));
                GD.Print($"[test] settings {settingsMode} stock={stock} custom={hits} hp={string.Join(",",foes.Select(f=>f.CurrentHp))}");
                if((stock>0)==custom||hits!=(custom?7:0)||foes.Any(f=>f.CurrentHp!=151))throw new Exception("Seven Stars fallback");
                if(settingsMode!="absent")Switch(SkinSettings.Effects,custom);
                GD.Print("[test] settings passed");
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_PILES")=="1"){
                var ui=MegaCrit.Sts2.Core.Nodes.Rooms.NCombatRoom.Instance!.Ui;
                var pile=ui.ExhaustPile;
                var ring=pile.GetNode<Sprite2D>("Icon/GPTRing");
                var slips=pile.GetNode<Sprite2D>("Icon/GPTCards");
                var count=pile.GetNode<Label>("CountContainer/Count");
                var button=ui.EndTurnButton;
                var imageNode=button.GetNode<TextureRect>("Visuals/Image");
                var original=imageNode.Texture;
                if(pile.Visible)throw new Exception("Empty exhaust shown");
                await Play<DefendRegent>();await Play<DefendRegent>();await Play<DefendRegent>();
                await Wait(.9);Shot("glow");
                button.Call("OnFocus");await Wait(.35);Shot("hover");button.Call("OnUnfocus");
                await Add<BigBang>();await Play<BigBang>();await Wait(.8);Shot("exhaust");
                if(!pile.Visible||count.Text!="1")throw new Exception("First exhaust "+count.Text);
                var spinStart=Time.GetTicksMsec();var angle=ring.Rotation;ulong spinFrame=0;float delta=0;
                while(delta<Mathf.Tau && Time.GetTicksMsec()-spinStart<23000){
                    await tree.ToSignal(tree,SceneTree.SignalName.ProcessFrame);
                    if(Time.GetTicksMsec()-spinStart<spinFrame*1000/12)continue;
                    delta+=Mathf.Wrap(ring.Rotation-angle,-Mathf.Pi,Mathf.Pi);
                    angle=ring.Rotation;
                    using var screen=tree.Root.GetTexture().GetImage();
                    using var crop=screen.GetRegion(new Rect2I(1040,510,240,210));
                    crop.SavePng(Path.Combine(path,$"spin{spinFrame++:D3}.png"));
                }
                GD.Print($"[test] ring delta {delta} rad, {spinFrame} samples");
                if(delta<Mathf.Tau||spinFrame<180||slips.Rotation!=0||count.Rotation!=0)throw new Exception("Spin");
                await Add<BigBang>();await Play<BigBang>();await Wait(.6);Shot("two");
                if(count.Text!="2")throw new Exception("Second exhaust "+count.Text);
                int round=combat.RoundNumber;
                button.CallReleaseLogic();await Wait(.6);Shot("ending");
                for(int i=0;i<120&&combat.RoundNumber==round;i++)await Wait(.1);
                bool ReadyOnScreen()=>button.Get("CanTurnBeEnded").AsBool()&&imageNode.IsVisibleInTree()&&
                    button.GetViewportRect().Encloses(button.GetGlobalRect())&&
                    button.GetNode<Label>("Visuals/Label").Text.Contains("2");
                for(int i=0;i<180&&!ReadyOnScreen();i++)await Wait(.1);
                await Wait(1);Shot("next");
                if(combat.RoundNumber==round||!ReadyOnScreen()||
                    imageNode.Texture!=original||count.Text!="2")
                    throw new Exception("Turn or texture reset");
                GD.Print("[test] piles passed");
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_ART")=="1"){
                var keys=Godot.FileAccess.GetFileAsString("res://GPTRegentCards/ids.txt").Split('\n',StringSplitOptions.RemoveEmptyEntries);
                if(keys.Distinct().Count()!=95)throw new Exception("Portrait count");
                var cards=keys.Order().Select(k=>combat.CreateCard(
                    ModelDb.GetById<CardModel>(new ModelId("CARD",k.ToUpperInvariant())),player)).ToList();
                foreach(var c in cards){
                    var id=c.Id.Entry.ToLowerInvariant();
                    if(!c.Portrait.ResourceName.EndsWith(id+".small.webp") ||
                       !c.BigPortrait.ResourceName.EndsWith(id+".big.webp"))throw new Exception("Missing "+id);
                }
                await Wait(.8);Shot("hand");
                var inspect=NGame.Instance.GetInspectCardScreen();
                for(int i=0;i<cards.Count;i++){
                    inspect.Open(cards,i);await Wait(.48);Shot(cards[i].Id.Entry.ToLowerInvariant());
                    inspect.Close();await Wait(.12);
                }
                GD.Print("[test] portraits passed");
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_FRAMES")=="1"){
                var cards=new List<CardModel>{combat.CreateCard<CrescentSpear>(player),combat.CreateCard<SevenStars>(player),
                    combat.CreateCard<Stardust>(player),combat.CreateCard<Convergence>(player),
                    combat.CreateCard<NeutronAegis>(player),combat.CreateCard<AstralPulse>(player)};
                foreach(var card in cards.Take(3))await CardPileCmd.Add(card,PileType.Hand);
                await Wait(1.2);Shot("hand");
                var inspect=NGame.Instance.GetInspectCardScreen();
                for(int i=0;i<cards.Count;i++){
                    inspect.Open(cards,i);await Wait(.8);Shot("card"+i);inspect.Close();await Wait(.4);
                }
                GD.Print("[test] frames captured");
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_INLINE")=="1"){
                var cards=new List<CardModel>{combat.CreateCard<BigBang>(player),combat.CreateCard<Convergence>(player),
                    hand.Cards.OfType<Venerate>().First()};
                var inspect=NGame.Instance.GetInspectCardScreen();
                for(int i=0;i<cards.Count;i++){
                    var card=cards[i];
                    foreach(var text in new[]{card.GetDescriptionForPile(PileType.None),card.GetDescriptionForUpgradePreview()}){
                        if(!text.Contains("res://gpt_regent/inline/star.png") || (i<2&&!text.Contains("res://gpt_regent/inline/energy.png")))
                            throw new Exception("Missing inline icon "+text);
                    }
                    inspect.Open(cards,i);
                    await Wait(.8);
                    Shot("card"+i);
                    inspect.Close();
                    await Wait(.4);
                }
                if(ModelDb.Card<ChargeBattery>().GetDescriptionForPile(PileType.None).Contains("res://gpt_regent/inline/"))
                    throw new Exception("Other character changed");
                if(!ModelDb.Card<BigBang>().GetDescriptionForPile(PileType.None).Contains("res://gpt_regent/inline/energy.png"))
                    throw new Exception("Library description missing icon");

                string energy="res://gpt_regent/inline/energy.png";
                string star="res://gpt_regent/inline/star.png";
                var firstEnergy=PreloadManager.Cache.GetTexture2D(energy);
                var firstStar=PreloadManager.Cache.GetTexture2D(star);
                // Exercise the same eviction used on room changes and return to menu.
                PreloadManager.Cache.UnloadMissedCacheAssets();
                await Wait(.2);
                if(GodotObject.IsInstanceValid(firstEnergy) || GodotObject.IsInstanceValid(firstStar))
                    throw new Exception("Inline textures stayed cached");
                foreach(string resource in new[]{energy,star}){
                    if(ResourceLoader.Load<Texture2D>(resource)?.GetSize()!=new Vector2(24,24))
                        throw new Exception("Failed to reload "+resource);
                }
                if(HoverTipFactory.ForEnergy(player) is not HoverTip tip || tip.Icon?.GetSize()!=new Vector2(24,24))
                    throw new Exception("Energy tooltip lost its icon");

                var reported=new (CardModel Card,string Icon)[]{
                    (combat.CreateCard<KnockoutBlow>(player),star),
                    (combat.CreateCard<Hegemony>(player),energy),
                    (combat.CreateCard<ShiningStrike>(player),star),
                    (combat.CreateCard<Constellation>(player),energy)};
                void CheckCard(Node screen,CardModel card,string icon){
                    var node=screen.FindChildren("*","",true,false).OfType<NCard>()
                        .First(n=>n.IsVisibleInTree()&&n.Model?.Id==card.Id);
                    if(!node.GetNode<RichTextLabel>("%DescriptionLabel").Text.Contains("[img]"+icon+"[/img]"))
                        throw new Exception("Missing rendered icon for "+card.Id);
                }
                var reward=NCardRewardSelectionScreen.ShowScreen(reported.Select(pair=>new CardCreationResult(pair.Card)).ToArray(),[])!;
                await Wait(1.1);
                foreach(var (card,icon) in reported)CheckCard(reward,card,icon);
                Shot("reward-after-eviction");

                await NGame.Instance.ReturnToMainMenu();
                await Wait(1.5);
                NModalContainer.Instance?.Clear();
                var stack=NGame.Instance.MainMenu!.SubmenuStack;
                var library=stack.GetSubmenuType<NCardLibrary>();
                stack.Push(library);
                library.GetNode<NCardPoolFilter>("%RegentPool").IsSelected=true;
                var search=library.GetNode<LineEdit>("%SearchBar/TextArea");
                foreach(var (card,icon) in reported){
                    search.Text=card.Title;
                    search.EmitSignal(LineEdit.SignalName.TextSubmitted,search.Text);
                    await Wait(.65);
                    CheckCard(library,card,icon);
                    Shot("library-"+card.Id.Entry.ToLowerInvariant());
                }
                GD.Print("[test] inline passed");
                NGame.Instance.Quit();return;
            }
            if(System.Environment.GetEnvironmentVariable("GPT_REGENT_COUNTERS")=="1"){
                var panel=tree.Root.FindChild("GPTCounters",true,false)??throw new Exception("Counters missing");
                var counter=panel.GetParent();
                var label=counter.GetNode<Label>("Label");
                var stars=counter.GetNode<RichTextLabel>("StarCounter/MarginContainer/CountLabel");
                void Check(string key){
                    if(counter.GetNode<Control>("Layers").IsVisibleInTree())
                        throw new Exception("Stock energy art visible");
                    var stateNow=player.PlayerCombatState!;
                    string value=label.Text,count=stars.GetParsedText().Trim();
                    if(value!=$"{stateNow.Energy}/{stateNow.MaxEnergy}"||count!=stateNow.Stars.ToString())
                        throw new Exception($"Counter mismatch {value} {count}");
                    GD.Print("[test] counters ",key," ",value," stars ",count);
                    Shot(key);
                }
                using var counterTimes=new StreamWriter(Path.Combine(path,"counter.times"));
                int counterFrame=0;
                async Task Record(double seconds){
                    ulong until=Time.GetTicksMsec()+(ulong)(seconds*1000);
                    while(Time.GetTicksMsec()<until){
                        await Wait(.03);
                        counterTimes.WriteLine(Time.GetTicksMsec());
                        using var im=tree.Root.GetTexture().GetImage();
                        im.SaveJpg(Path.Combine(path,$"counter{counterFrame++:D4}.jpg"),.97f);
                    }
                }
                Check("full");await Record(2);
                var play=Play<DefendRegent>();
                await Record(3);await play;
                await PlayerCmd.GainStars(9,player);await Record(2);Check("spent");
                await PlayerCmd.LoseEnergy(player.PlayerCombatState!.Energy,player);
                await PlayerCmd.LoseStars(player.PlayerCombatState.Stars,player);
                await Record(2);Check("empty");
                await PlayerCmd.GainEnergy(12,player);await PlayerCmd.GainStars(123,player);
                await Record(3);Check("extra");
                counterTimes.Flush();
                GD.Print("[test] counters passed ",counterFrame);
                await NGame.Instance.ReturnToMainMenu();NGame.Instance.Quit();return;
            }
            async Task Damage(int amount){
                await CreatureCmd.Damage(new ThrowingPlayerChoiceContext(),hero,amount,ValueProp.Move,combat.HittableEnemies.First());
            }
            bool gallery=System.Environment.GetEnvironmentVariable("GPT_REGENT_GALLERY")=="1";
            int frame=0;
            async Task Gallery(){
                NHoverTipSet.Clear();
                NHoverTipSet.shouldBlockHoverTips=true;
                foreach(var foe in combat.HittableEnemies){
                    await CreatureCmd.SetMaxHp(foe,999);
                    await CreatureCmd.SetCurrentHp(foe,999);
                }
                await CardPileCmd.RemoveFromCombat(hand.Cards.ToList());
                void Mark(string key){
                    GD.Print("[gallery] ",key," ",frame);
                    File.AppendAllText(Path.Combine(path,"clips.csv"),$"{key},{frame}\n");
                }
                async Task Cast<T>(string key,bool targeted=true,int side=-1,bool upgrade=false) where T:CardModel{
                    if(!hand.Cards.OfType<T>().Any())await Add<T>();
                    if(upgrade)CardCmd.Upgrade(hand.Cards.OfType<T>().First());
                    await Wait(.48);
                    Mark(key);
                    await Wait(.32);
                    bool other=side>=0 && combat.HittableEnemies.OrderByDescending(c=>c.CurrentHp).First()!=combat.HittableEnemies.ElementAt(side);
                    await Play<T>(targeted,other);
                    Mark("end");
                }
                async Task Wings(){
                    Mark("void/cycle");
                    int round=combat.RoundNumber;
                    await Add<VoidForm>();await Play<VoidForm>();
                    var wings=layer.GetNode<Node2D>("VoidWings");
                    for(int i=0;i<200 && (combat.RoundNumber==round || !wings.Visible || wings.GetMeta("remaining").AsInt32()!=2);i++)await Wait(.1);
                    await Wait(1.6);
                    if(combat.RoundNumber==round || wings.GetMeta("remaining").AsInt32()!=2)throw new Exception("Wing refresh failed");
                    await Add<DefendRegent>();await Play<DefendRegent>();
                    await Add<DefendRegent>();await Play<DefendRegent>();
                    if(wings.GetMeta("remaining").AsInt32()!=0)throw new Exception("Wing consumption failed");
                    Mark("end");
                }
                if(meteorTest){
                    if(System.Environment.GetEnvironmentVariable("GPT_REGENT_HIDE_PLAYED")=="1")
                        MegaCrit.Sts2.Core.Nodes.Rooms.NCombatRoom.Instance!.Ui.PlayContainer.Modulate=Colors.Transparent;
                    await PlayerCmd.SetEnergy(3,player);
                    await Cast<StrikeRegent>("star-drop/near",true,0);
                    await Cast<StrikeRegent>("star-drop/far",true,1);
                    if(BattleEffects.Events.Count(e=>e.Name.StartsWith("star drop contact"))!=2 ||
                       layer.FindChild("StarDrop",true,false)!=null ||
                       layer.FindChild("MeteorSky",true,false)!=null ||
                       layer.FindChild("MeteorFigure",true,false)!=null)
                        throw new Exception("Meteor lighting or contact cleanup");
                    NHoverTipSet.shouldBlockHoverTips=false;
                    GD.Print("[test] gallery passed");
                    return;
                }
                if(System.Environment.GetEnvironmentVariable("GPT_REGENT_SINGLE_METEOR_ONLY")=="1"){
                    await PlayerCmd.SetEnergy(10,player);
                    await PlayerCmd.SetStars(10,player);
                    await Cast<FallingStar>("strike/near",true,0);
                    await Cast<CollisionCourse>("strike/far",true,1);
                    if(BattleEffects.Events.Count(e=>e.Name.StartsWith("meteor contact"))!=2 ||
                       layer.FindChild("MeteorFigure",true,false)!=null)
                        throw new Exception("Meteor contact or cleanup");
                    NHoverTipSet.shouldBlockHoverTips=false;
                    GD.Print("[test] gallery passed");
                    return;
                }
                if(System.Environment.GetEnvironmentVariable("GPT_REGENT_BOMBARD_ONLY")=="1"){
                    await PlayerCmd.SetEnergy(3,player);
                    var foes=combat.HittableEnemies.ToArray();
                    await Add<Bombardment>();
                    var bomb=hand.Cards.OfType<Bombardment>().Single();
                    await Cast<Bombardment>("bombard/manual",true,SkinSettings.Alternate?0:1);
                    if(foes.Sum(n=>999-n.CurrentHp)!=18||bomb.Pile?.Type!=PileType.Exhaust)
                        throw new Exception("Manual bombardment");
                    Mark("bombard/turn");
                    PlayerCmd.EndTurn(player,false);
                    for(int i=0;i<240&&BattleEffects.Events.Count(e=>e.Name.StartsWith("bombardment contact"))<2;i++)await Wait(.05);
                    GD.Print("[test] bombardment replay frame ",frame);
                    await Wait(1.75);
                    Mark("end");
                    GD.Print("[test] bombardment HP ",string.Join(",",foes.Select(n=>n.CurrentHp)));
                    if(BattleEffects.Events.Count(e=>e.Name.StartsWith("bombardment contact"))!=2||
                       BattleEffects.Events.Count(e=>e.Name=="bombardment missile hidden")!=2||
                       BattleEffects.Events.Count(e=>e.Name=="bombardment blunt replaced")!=2||
                       bomb.Pile?.Type!=PileType.Exhaust||layer.FindChild("Bombard",true,false)!=null||
                       layer.FindChild("BombardTrail",true,false)!=null||layer.FindChild("MeteorFigure",true,false)!=null)
                        throw new Exception("Bombardment replay or cleanup");
                    NHoverTipSet.shouldBlockHoverTips=false;
                    GD.Print("[test] gallery passed");
                    return;
                }
                if(System.Environment.GetEnvironmentVariable("GPT_REGENT_COMET_ONLY")=="1"){
                    await PlayerCmd.SetStars(30,player);
                    await PlayerCmd.SetEnergy(20,player);
                    await Cast<Comet>("comet/near",true,0);
                    await Cast<Comet>("comet/far",true,1);
                    NHoverTipSet.shouldBlockHoverTips=false;
                    GD.Print("[test] gallery passed");
                    return;
                }
                if(System.Environment.GetEnvironmentVariable("GPT_REGENT_WINGS_ONLY")=="1"){
                    await Wings();
                    NHoverTipSet.shouldBlockHoverTips=false;
                    GD.Print("[test] gallery passed");
                    return;
                }
                await PlayerCmd.GainStars(4,player);
                await Cast<Radiate>("radiate/burst",false);
                await PlayerCmd.SetStars(30,player);
                await Cast<DefendRegent>("guard/guard",false);
                await Cast<StrikeRegent>("star-drop/near",true,0);
                await Cast<StrikeRegent>("star-drop/far",true,1);
                await Cast<MeteorShower>("meteor-shower/preview",false);
                await Cast<ShiningStrike>("starlight/single");
                await Cast<CelestialMight>("starlight/triple");
                await Cast<CelestialMight>("starlight/quad",upgrade:true);
                await Cast<GammaBlast>("rift/near",true,0);
                await Cast<GammaBlast>("rift/far",true,1);
                await Cast<DyingStar>("pulse/single",false);
                await Cast<AstralPulse>("pulse/double",false);
                await PlayerCmd.SetEnergy(20,player);
                await PlayerCmd.SetStars(30,player);
                await Cast<CrescentSpear>("lance/single");
                await PlayerCmd.SetEnergy(4,player);
                await Cast<HeavenlyDrill>("lance/eight");
                await PlayerCmd.SetEnergy(20,player);
                await Cast<Hegemony>("dragon-breath/near",true,0);
                await Cast<Hegemony>("dragon-breath/far",true,1);
                await Cast<CrushUnder>("crash-landing/preview",false);
                await Cast<SevenStars>("seven-stars/combat",false);
                await Cast<LunarBlast>("lunar/ring");
                await Cast<Supermassive>("supermassive/lens");
                await PlayerCmd.SetStars(6,player);
                await Cast<Stardust>("stardust/six",false);
                await PlayerCmd.SetEnergy(20,player);
                await Cast<MinionStrike>("minion/star");
                await Cast<WroughtInWar>("hammer/near",true,0);
                await Cast<WroughtInWar>("hammer/far",true,1);
                await Cast<Bulwark>("sovereign/forge/forge",false);
                Mark("sovereign/orbit/growth");
                foreach(int amount in new[]{15,20,20}){await ForgeCmd.Forge(amount,player,null);await Wait(1.55);}
                Mark("end");
                var sword=hand.Cards.OfType<SovereignBlade>().Single();
                await Cast<SovereignBlade>("sovereign/attack/rift");
                await CardPileCmd.Add(sword,PileType.Hand);
                await Add<SeekingEdge>();await Play<SeekingEdge>();
                await Cast<SovereignBlade>("sovereign/aoe/dimension",false);
                await CardPileCmd.Add(sword,PileType.Exhaust);
                await Wait(1);
                await Wings();
                NHoverTipSet.shouldBlockHoverTips=false;
                GD.Print("[test] gallery passed");
            }
            async Task Exercise(){
                await Wait(.7);
                await PlayerCmd.GainEnergy(20,player);
                if(gallery){await Gallery();return;}
#if LORD_LOCAL
                if(System.Environment.GetEnvironmentVariable("GPT_LORD_CHAIN")=="1"){
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                    foreach(var foe in combat.HittableEnemies){
                        await CreatureCmd.SetMaxHp(foe,500);await CreatureCmd.SetCurrentHp(foe,500);
                    }
                    var wings=layer.GetNode<Node2D>("VoidWings");
                    async Task Send<T>(double delay,bool targeted=false) where T:CardModel{
                        var card=hand.Cards.OfType<T>().First();
                        var victim=targeted?combat.HittableEnemies.First():null;
                        GD.Print("[lord] play ",card.Id.Entry," ",frame);
                        if(!card.TryManualPlay(victim))throw new Exception("Rejected "+card.Id.Entry);
                        await Wait(delay);
                    }
                    await Wait(1.25);
                    await Send<StrikeRegent>(.62,true);
                    await Send<Venerate>(.57);
                    await Send<DefendRegent>(1.35);
                    await CardPileCmd.RemoveFromCombat(hand.Cards.ToList());
                    int round=combat.RoundNumber;
                    await Add<VoidForm>();await Play<VoidForm>();
                    for(int i=0;i<200&&(combat.RoundNumber==round||!wings.Visible||wings.GetMeta("remaining").AsInt32()!=2);i++)await Wait(.1);
                    if(!wings.Visible||wings.GetMeta("remaining").AsInt32()!=2)throw new Exception("No wing refresh");
                    // The power refresh precedes the draw and energy reset.
                    await Wait(1.65);
                    await CardPileCmd.RemoveFromCombat(hand.Cards.ToList());
                    await PlayerCmd.GainEnergy(25,player);
                    for(int i=0;i<4;i++){await Add<StrikeRegent>();await Add<Venerate>();}
                    await Add<DefendRegent>();
                    await Wait(1.25);
                    int stars=player.PlayerCombatState!.Stars,chainHp=combat.HittableEnemies.First().CurrentHp;
                    for(int i=0;i<3;i++)await Send<StrikeRegent>(.56,true);
                    await Wait(.95);
                    for(int i=0;i<3;i++)await Send<Venerate>(.51);
                    await Wait(.58);
                    await Send<DefendRegent>(.44);
                    await Send<StrikeRegent>(.45,true);
                    await Send<Venerate>(.62);
                    await Damage(hero.Block+2);await Wait(1.18);
                    if(player.PlayerCombatState.Stars-stars!=8||chainHp-combat.HittableEnemies.First().CurrentHp!=24)
                        throw new Exception("Chain outcome mismatch");
                    await CardPileCmd.RemoveFromCombat(hand.Cards.ToList());
                    await Add<ChildOfTheStars>();await Wait(.4);
                    await Send<ChildOfTheStars>(2.36);
                    await Add<Begone>();await Add<StrikeRegent>();await Wait(.35);
                    await Send<Begone>(.91);await Send<MinionStrike>(.95,true);
                    await Wait(.64);
                    if(!wings.Visible||wings.GetMeta("remaining").AsInt32()!=0)throw new Exception("Wrong final wing state");
                    GD.Print("[lord] chain passed");
                    return;
                }
#endif
                if(voidTest){
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
#if VOID_LORD
                    async Task NextRound(int old){
                        for(int i=0;i<200&&combat.RoundNumber==old;i++)await Wait(.1);
                        await Wait(1.3);
                        if(combat.RoundNumber==old)throw new Exception("Void Form turn did not resolve");
                        await CardPileCmd.RemoveFromCombat(hand.Cards.ToList());
                        await PlayerCmd.GainEnergy(30,player);
                    }
                    foreach(var foe in combat.HittableEnemies.ToArray()){
                        await CreatureCmd.SetMaxHp(foe,400);await CreatureCmd.SetCurrentHp(foe,400);
                    }
                    if(layer.HasNode("VoidLord")||layer.HasNode("LordBones")||layer.HasNode("VoidWings")||
                       !layer.HasNode("C1Bones"))throw new Exception("Wrong initial form");
                    if(SkinSettings.Animation==SkinSettings.ByCard &&
                        (!SkinSettings.LordFilm(combat.CreateCard<SovereignBlade>(player))||
                         !SkinSettings.LordFilm(combat.CreateCard<BeatIntoShape>(player))||
                         !SkinSettings.LordFilm(combat.CreateCard<WroughtInWar>(player))||
                         SkinSettings.LordFilm(combat.CreateCard<StrikeRegent>(player))))
                        throw new Exception("Automatic finisher mapping");
                    if(System.Environment.GetEnvironmentVariable("GPT_REGENT_TRIGGER") is {} trigger){
                        await PlayerCmd.SetStars(10,player);
                        if(trigger=="hover"){
                            var face=(Sprite2D)tree.Root.FindChild("RegentHover",true,false)!;
                            var view=face.GetViewport();
                            var portrait=body.GetGlobalTransformWithCanvas().Origin-new Vector2(0,view.GetVisibleRect().Size.Y*.13f);
                            var cursor=portrait;
                            void Move()=>view.PushInput(new InputEventMouseMotion{Position=cursor,GlobalPosition=cursor},true);
                            async Task CheckHover(bool card,bool lord){
                                var hit=card?tree.Root.FindChildren("*","",true,false)
                                    .OfType<MegaCrit.Sts2.Core.Nodes.Cards.Holders.NHandCardHolder>()
                                    .First(h=>h.IsVisibleInTree() && h.CardModel is Arsenal).Hitbox
                                    : MegaCrit.Sts2.Core.Nodes.Rooms.NCombatRoom.Instance!.GetCreatureNode(hero)!.Hitbox;
                                cursor=card?hit.GetGlobalTransformWithCanvas()*(hit.Size*.5f):portrait;
                                if(card)cursor.Y=view.GetVisibleRect().Size.Y*.94f;
                                await Wait(.55);
                                var over=view.GuiGetHoveredControl();
                                if(over==null||(over!=hit&&!hit.IsAncestorOf(over)))throw new Exception("Missed hover target "+over?.GetPath());
                                if(BattleEffects.InForm(hero)!=lord||face.Visible==lord||
                                   (!lord&&(card?face.Texture.ResourceName!="smug":!face.Texture.ResourceName.StartsWith("hp-"))))
                                    throw new Exception($"Unexpected hover card={card} lord={lord}");
                            }
                            await CardPileCmd.RemoveFromCombat(hand.Cards.ToList());
                            await Add<Arsenal>();await Add<Genesis>();await Wait(.9);
                            tree.ProcessFrame+=Move;
                            try{
                                await CheckHover(true,false);await CheckHover(false,false);
                                await Play<Genesis>();
                                await CheckHover(false,true);await CheckHover(true,true);
                                if(!SkinSettings.Enabled(SkinSettings.CombatHover))throw new Exception("Hover setting changed");
                            }finally{tree.ProcessFrame-=Move;}
                            GD.Print("[test] E2 hover passed");
                            return;
                        }
                        if(trigger is "blade" or "normal" or "form"){
                            await Add<Genesis>();await Play<Genesis>();await Wait(1.3);
                            if(BattleEffects.InForm(hero)!=(trigger=="form"))throw new Exception("Form toggle");
                            var target=combat.HittableEnemies.First();
                            foreach(var foe in combat.HittableEnemies.Where(f=>f!=target).ToArray())await CreatureCmd.Kill(foe);
                            await CreatureCmd.SetCurrentHp(target,1);
                            await PlayerCmd.GainEnergy(10,player);
                            if(trigger=="normal")await Add<StrikeRegent>();else await ForgeCmd.Forge(20,player,null);
                            await Wait(.8);
                            string? movie=null;
                            void See(Node node){
                                if(node.Name=="AstraExecution"||node.Name=="LordExecution")movie=node.Name;
                            }
                            tree.NodeAdded+=See;
                            var finalCard=trigger=="normal"?(CardModel)hand.Cards.OfType<StrikeRegent>().First():
                                hand.Cards.OfType<SovereignBlade>().First();
                            if(!finalCard.TryManualPlay(target))throw new Exception("Rejected finisher");
                            for(int i=0;i<100&&movie==null&&target.IsAlive;i++)await Wait(.05);
                            await Wait(1.2);
                            tree.NodeAdded-=See;
                            if(movie!=(trigger switch{"normal"=>"AstraExecution","blade"=>"LordExecution",_=>null}))
                                throw new Exception("Unexpected movie "+movie);
                            if(movie!=null){
                                tree.Root.PushInput(new InputEventKey{Keycode=Key.Escape,Pressed=true},true);
                                tree.Root.PushInput(new InputEventKey{Keycode=Key.Escape,Pressed=false},true);
                            }
                            await Wait(1.8);
                            if(target.IsAlive)throw new Exception("Finisher damage missing");
                            GD.Print("[test] E2 lethal passed ",trigger," film=",movie??"none");
                            return;
                        }
                        switch(trigger){
                            case "genesis":await Add<Genesis>();await Play<Genesis>();break;
                            case "throne":await Add<TheSealedThrone>();await Play<TheSealedThrone>();break;
                            case "sword":await Add<SwordSage>();await Play<SwordSage>();break;
                            default:throw new Exception("Unknown form trigger");
                        }
                        await Wait(1.3);
                        var first=layer.GetNode<Node2D>("VoidLord");
                        if(first==null||!BattleEffects.InForm(hero))throw new Exception("Missing first transformation");
                        await Add<Genesis>();await Play<Genesis>();
                        if(layer.GetNode<Node2D>("VoidLord")!=first||layer.HasNode("VoidWings")||
                           tree.Root.FindChildren("VoidDraft","",true,false).Count!=1)
                            throw new Exception("Duplicate transformation");
                        GD.Print("[test] E2 first and repeat passed ",trigger);
                        return;
                    }
                    int round=combat.RoundNumber;
                    await Add<VoidForm>();await Play<VoidForm>();await NextRound(round);
                    var e2=layer.GetNode<Node2D>("VoidLord");
                    var paper=e2.GetTree().Root.FindChildren("VoidDraft","",true,false).Single();
                    void CheckE2(int amount){
                        if(hero.GetPowerAmount<VoidFormPower>()!=amount||layer.GetNodeOrNull<Node2D>("VoidLord")!=e2||
                            !paper.IsInsideTree()||layer.HasNode("VoidWings")||
                            orb.Modulate.A>.01f||combatArt.Modulate.A>.01f)throw new Exception("Wrong E2 state");
                        GD.Print("[test] E2 amount ",amount);
                    }
                    CheckE2(2);
                    BattleEffects.CheckShapeBags();
                    if(longHits){
                        const int count=50;
                        var foes=combat.HittableEnemies.ToArray();
                        foreach(var foe in foes){
                            await CreatureCmd.SetMaxHp(foe,1200);await CreatureCmd.SetCurrentHp(foe,1200);
                        }
                        async Task CheckChain<T>(int perHit,int targets,bool aimed=false) where T:CardModel {
                            var before=foes.Select(f=>f.CurrentHp+f.Block).ToArray();
                            int start=BattleEffects.Events.Count;
                            await Play<T>(aimed);
                            var sequence=BattleEffects.Events.Skip(start).Select(e=>e.Name)
                                .Where(n=>n.StartsWith("E2 impact ")).ToArray();
                            var damage=foes.Select((f,i)=>before[i]-f.CurrentHp-f.Block).ToArray();
                            GD.Print($"[test] long {typeof(T).Name} contacts={sequence.Length} damage={string.Join(",",damage)}");
                            if(!sequence.SequenceEqual(Enumerable.Range(1,count).SelectMany(i=>Enumerable.Repeat("E2 impact "+i,targets)))||
                                damage.Sum()!=count*targets*perHit||damage.Any(d=>d%perHit!=0)||
                                (targets>1&&damage.Any(d=>d!=count*perHit))||(aimed&&damage.Max()!=count*perHit))
                                throw new Exception("Long chain mismatch "+typeof(T).Name);
                            if(aimed)await PlayerCmd.GainEnergy(2,player);
                            await Add<StrikeRegent>();await Play<StrikeRegent>(true);
                        }
                        await PlayerCmd.SetStars(count,player);
                        await Add<Stardust>();await CheckChain<Stardust>(5,1);
                        await Add<Radiate>();
                        var hits=(MegaCrit.Sts2.Core.Localization.DynamicVars.CalculatedVar)hand.Cards.OfType<Radiate>().Single().DynamicVars["CalculatedHits"];
                        int need=count-(int)hits.Calculate(null);
                        if(need>0)await PlayerCmd.GainStars(need,player);
                        if(hits.Calculate(null)!=count)throw new Exception("Radiate setup "+hits.Calculate(null));
                        await CheckChain<Radiate>(3,foes.Length);
                        int firstDrill=BattleEffects.Events.Count;
                        for(int test=0;test<3;test++){
                            await PlayerCmd.SetEnergy(count/2,player);
                            await Add<HeavenlyDrill>();await CheckChain<HeavenlyDrill>(8,1,true);
                        }
                        var moves=BattleEffects.Events.Skip(firstDrill).Select(e=>e.Name).ToArray();
                        foreach(string move in new[]{"E2 Ellipse","E2 Newton","E2 spin","E2 spin end 50"})
                            if(moves.Count(name=>name==move)!=1)throw new Exception("Drill rotation "+move);
                        await Wait(2.8);CheckE2(2);
                        NHoverTipSet.shouldBlockHoverTips=false;
                        GD.Print("[test] E2 long chains passed");
                        return;
                    }
                    if(System.Environment.GetEnvironmentVariable("GPT_REGENT_DRAFTS")=="1"){
                        // Give all six compositions the same five foreground strokes.
                        for(int sheet=0;sheet<6;sheet++){
                            for(int i=0;i<5;i++){
                                await Add<StrikeRegent>();await Play<StrikeRegent>(true);
                            }
                            await Wait(sheet==2?2.7:.58);
                        }
                        var names=BattleEffects.Events.Where(e=>e.Name.StartsWith("E2 draft ")).Select(e=>e.Name).ToArray();
                        if(names.Length!=6||names.Distinct().Count()!=6)throw new Exception("Repeated draft sheet");
                        GD.Print("[test] six drafts passed");
                        NHoverTipSet.shouldBlockHoverTips=false;
                        return;
                    }
                    var priorHp=combat.HittableEnemies.Sum(c=>c.CurrentHp);
                    for(int i=0;i<5;i++){await Add<StrikeRegent>();await Play<StrikeRegent>(true);}
                    if(combat.HittableEnemies.Sum(c=>c.CurrentHp)>=priorHp)throw new Exception("No damage");
                    // Repeat the two illustrated relay routes using real combat actions.
                    await Add<StrikeRegent>();await Play<StrikeRegent>(true);
                    await Add<CelestialMight>();await Play<CelestialMight>(true);
                    await Add<CrushUnder>();await Play<CrushUnder>();
                    await PlayerCmd.SetStars(7,player);
                    await Add<Stardust>();await Play<Stardust>();
                    await Add<StrikeRegent>();await Play<StrikeRegent>(true);
                    await Add<CelestialMight>();await Play<CelestialMight>(true);
                    await Add<StrikeRegent>();await Play<StrikeRegent>(true);
                    await PlayerCmd.SetStars(7,player);
                    await Add<SevenStars>();await Play<SevenStars>();
                    await Add<StrikeRegent>();await Play<StrikeRegent>(true);
                    await Add<StrikeRegent>();await Play<StrikeRegent>(true);
                    await Add<CelestialMight>();await Play<CelestialMight>(true);
                    await PlayerCmd.GainEnergy(20,player);
                    int groupStart=BattleEffects.Events.Count;
                    for(int i=0;i<3;i++){
                        await Add<Venerate>();await Play<Venerate>();
                        await Add<DefendRegent>();await Play<DefendRegent>();
                        await Add<ChildOfTheStars>();await Play<ChildOfTheStars>();
                    }
                    var drawn=BattleEffects.Events.Skip(groupStart).Select(e=>e.Name).ToArray();
                    foreach(string id in new[]{"Mobius","Inverse","Bezier","Envelope","Potential","Norm","Basis","Symmetry","Disk"})
                        if(drawn.Count(e=>e=="E2 "+id)!=1)throw new Exception("Missing or repeated "+id);
                    if(!BattleEffects.Events.Any(e=>e.Name=="E2 join Open"))throw new Exception("Missed ellipse handoff");
                    if(hero.Block<=0)throw new Exception("No block");
                    await ForgeCmd.Forge(10,player,null);await Wait(.55);
                    await Play<SovereignBlade>(true);
                    await Damage(hero.Block+2);await Wait(.5);
                    CheckE2(2);
                    round=combat.RoundNumber;
                    await Add<VoidForm>();await Play<VoidForm>();await NextRound(round);CheckE2(4);
                    await PowerCmd.Remove<VoidFormPower>(hero);await Wait(.6);CheckE2(0);
                    foreach(var foe in combat.HittableEnemies.ToArray())await CreatureCmd.Kill(foe);
                    for(int i=0;i<160&&CombatManager.Instance.IsInProgress;i++)await Wait(.05);
                    await Wait(.25);
                    if(CombatManager.Instance.IsInProgress||GodotObject.IsInstanceValid(paper)||GodotObject.IsInstanceValid(e2))
                        throw new Exception("E2 did not leave the arena");
                    GD.Print("[test] E2 cleanup passed");
#else
                    var wings=layer.GetNode<Node2D>("VoidWings");
                    void Check(int n){
                        int actual=wings.Visible?wings.GetMeta("remaining").AsInt32():-1;
                        GD.Print($"[test] wings expected={n} actual={actual} amount={hero.GetPowerAmount<VoidFormPower>()}");
                        if(actual!=n||layer.GetChildren().Count(c=>c.Name=="VoidWings")!=1)
                            throw new Exception("Wrong wing state");
                    }
                    async Task Refresh(int round,int n){
                        for(int i=0;i<200&&(combat.RoundNumber==round||!wings.Visible||wings.GetMeta("remaining").AsInt32()!=n);i++)await Wait(.1);
                        await Wait(1.6);Check(n);
                    }
                    await Add<ChildOfTheStars>();await Play<ChildOfTheStars>();Check(-1);
                    int round=combat.RoundNumber;
                    await Add<VoidForm>();await Play<VoidForm>();await Refresh(round,2);
                    await Add<DefendRegent>();
                    await CardCmd.AutoPlay(new ThrowingPlayerChoiceContext(),hand.Cards.OfType<DefendRegent>().First(),null);
                    await Wait(1.6);Check(2);
                    await Add<ChildOfTheStars>();await Play<ChildOfTheStars>();Check(1);
                    await Add<DefendRegent>();await Play<DefendRegent>();Check(0);
                    await PlayerCmd.GainEnergy(5,player);
                    await Add<ChildOfTheStars>();await Play<ChildOfTheStars>();Check(0);
                    round=combat.RoundNumber;PlayerCmd.EndTurn(player,false);await Refresh(round,2);
                    round=combat.RoundNumber;await Add<VoidForm>();await Play<VoidForm>();await Refresh(round,4);
                    if(!shown.Contains("power")||!shown.Contains("powerBody"))throw new Exception("Missing power variant");
                    foreach(var foe in combat.HittableEnemies.ToArray()){
                        await CreatureCmd.SetMaxHp(foe,400);await CreatureCmd.SetCurrentHp(foe,400);
                    }
                    await Add<CrashLanding>();await Play<CrashLanding>();Check(3);
                    var stock=(CanvasItem)HarmonyLib.AccessTools.Field(typeof(VoidFormPower),"_vfx").GetValue(hero.GetPower<VoidFormPower>())!;
                    if(stock.Visible||wings.Modulate.A<.99f)throw new Exception("Wrong visuals after landing");
                    await Add<StrikeRegent>();await Play<StrikeRegent>(true);
                    await Add<Venerate>();await Play<Venerate>();
                    await Damage(hero.Block+2);await Wait(1.2);
                    await PowerCmd.Remove<VoidFormPower>(hero);await Wait(1.2);Check(-1);
                    if(GodotObject.IsInstanceValid(stock)&&stock.Visible)throw new Exception("Stock rays returned after removal");
#endif
                    NHoverTipSet.shouldBlockHoverTips=false;
                    return;
                }
                if(massTest){
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                    var foes=combat.HittableEnemies.ToArray();
                    foreach(var foe in foes){await CreatureCmd.SetMaxHp(foe,400);await CreatureCmd.SetCurrentHp(foe,400);}
                    int generated=0;
                    async Task Cast(int n,bool upgrade,bool other,bool kill=false){
                        while(generated<n){
                            await CardPileCmd.AddGeneratedCardToCombat(combat.CreateCard<Finesse>(player),PileType.Discard,player);
                            generated++;
                        }
                        var card=combat.CreateCard<Supermassive>(player);
                        await CardPileCmd.Add(card,PileType.Hand);
                        if(upgrade)CardCmd.Upgrade(card);
                        if(kill)await CreatureCmd.SetCurrentHp(foes[0],1);
                        var enemy=combat.HittableEnemies.OrderByDescending(c=>c.CurrentHp).Skip(other?1:0).First();
                        var spare=foes.Single(c=>c!=enemy);
                        int hp=enemy.CurrentHp,untouched=spare.CurrentHp,energy=player.PlayerCombatState!.Energy;
                        int start=BattleEffects.Events.Count;
                        int Hits()=>CombatManager.Instance.History.Entries.OfType<MegaCrit.Sts2.Core.Combat.History.Entries.DamageReceivedEntry>().Count(e=>e.Receiver==enemy);
                        int priorHits=Hits();
                        await Play<Supermassive>(true,other);
                        int Seen(string key)=>BattleEffects.Events.Skip(start).Count(e=>e.Name.StartsWith(key));
                        GD.Print($"[test] mass generated={n} upgraded={upgrade} hp={hp}->{enemy.CurrentHp} spare={spare.CurrentHp} energy={energy}->{player.PlayerCombatState.Energy}");
                        if(enemy.CurrentHp!=Math.Max(0,hp-5-n*(upgrade?4:3))||spare.CurrentHp!=untouched||
                           player.PlayerCombatState.Energy!=energy-1||Seen($"mass start count={n} ")!=1||Seen("mass burst")!=1||
                           Seen("mass replace slash")!=1||Seen("mass cleanup")!=1||Hits()-priorHits!=1||
                           layer.FindChild("MassCore",true,false)!=null||layer.FindChild("MassSky",true,false)!=null)
                            throw new Exception("Supermassive count, damage, cost or cleanup");
                    }
                    await Cast(0,false,false);
                    await Cast(10,false,false);
                    await Cast(24,true,true);
                    await Cast(27,false,true,true);
                    await CardPileCmd.Add(combat.CreateCard<StrikeRegent>(player),PileType.Hand);
                    int beforeStrike=foes[1].CurrentHp;
                    await Play<StrikeRegent>(true);
                    if(foes[1].CurrentHp!=beforeStrike-6||layer.FindChild("Meteor",true,false)!=null)
                        throw new Exception("Strike after Supermassive");
                    NHoverTipSet.shouldBlockHoverTips=false;return;
                }
                if(dustTest){
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                    var foes=combat.HittableEnemies.ToArray();
                    foreach(var foe in foes){await CreatureCmd.SetMaxHp(foe,400);await CreatureCmd.SetCurrentHp(foe,400);}
                    int Seen(string key)=>BattleEffects.Events.Count(e=>e.Name.StartsWith("dust "+key));
                    async Task Cast(int stars,bool upgrade=false,bool final=false){
                        await PlayerCmd.SetStars(stars,player);
                        await Add<Stardust>();
                        var card=hand.Cards.OfType<Stardust>().Single();
                        if(upgrade)CardCmd.Upgrade(card);
                        var state=player.PlayerCombatState!;
                        int energy=state.Energy,hp=foes.Sum(f=>f.CurrentHp);
                        int beforeStrikes=strikes;
                        int launches=Seen("launch"),hits=Seen("contact"),clean=Seen("cleanup");
                        if(final){
                            if(!card.TryManualPlay(null))throw new Exception("Rejected final Stardust");
                            await Wait(3);
                        }else await Play<Stardust>();
                        int expected=final?foes.Length:stars,damage=hp-foes.Sum(f=>f.CurrentHp);
                        GD.Print($"[test] dust X={stars} upgraded={upgrade} hits={Seen("contact")-hits} damage={damage} hp={foes[0].CurrentHp},{foes[1].CurrentHp} stars={state.Stars}");
                        if(Seen("launch")-launches!=expected||Seen("contact")-hits!=expected||Seen("cleanup")-clean!=expected||
                           layer.FindChild("DustTrail",true,false)!=null||layer.FindChild("DustImpact",true,false)!=null||
                           damage!=(final?hp:stars*(upgrade?7:5))||(!final&&(state.Stars!=0||state.Energy!=energy)))
                            throw new Exception("Stardust count, cost, damage or cleanup");
                        if(stars==50 && strikes-beforeStrikes!=1)
                            throw new Exception("Expected one real-time strike for fifty shots");
                    }
                    await Cast(0);await Cast(1);await Cast(4,true);await Cast(50);
                    foreach(var foe in foes)await CreatureCmd.SetCurrentHp(foe,1);
                    await Cast(8,final:true);
                    NHoverTipSet.shouldBlockHoverTips=false;
                    return;
                }
                if(lunarTest){
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                    var foes=combat.HittableEnemies.ToArray();
                    foreach(var foe in foes){await CreatureCmd.SetMaxHp(foe,200);await CreatureCmd.SetCurrentHp(foe,200);}
                    int Seen(string key)=>BattleEffects.Events.Count(e=>e.Name.StartsWith("lunar "+key));
                    async Task ShotTest(int expectedHits,bool upgrade,bool other=false){
                        await Add<LunarBlast>();
                        var card=hand.Cards.OfType<LunarBlast>().Single();
                        if(upgrade)CardCmd.Upgrade(card);
                        var enemy=combat.HittableEnemies.OrderByDescending(c=>c.CurrentHp).Skip(other?1:0).First();
                        int hp=enemy.CurrentHp,energy=player.PlayerCombatState!.Energy;
                        int starts=Seen("start"),hits=Seen("contact"),launch=Seen("launch"),clean=Seen("cleanup");
                        await Play<LunarBlast>(true,other);
                        GD.Print($"[test] lunar upgraded={upgrade} hits={Seen("contact")-hits} hp={hp}->{enemy.CurrentHp} energy={energy}->{player.PlayerCombatState!.Energy}");
                        if(Seen("start")-starts!=Math.Sign(expectedHits)||Seen("cleanup")-clean!=Math.Sign(expectedHits)||
                           Seen("contact")-hits!=expectedHits||Seen("launch")-launch!=expectedHits||
                           layer.FindChild("LunarSky",true,false)!=null||layer.FindChild("LunarBeam",true,false)!=null||
                           enemy.CurrentHp!=Math.Max(0,hp-expectedHits*(upgrade?5:4))||energy!=player.PlayerCombatState!.Energy)
                            throw new Exception("Lunar count, cost, damage or cleanup");
                    }
                    async Task Skill(){await Add<DefendRegent>();await Play<DefendRegent>();}
                    await ShotTest(0,false);
                    await Skill();await ShotTest(1,false);
                    await Skill();await Skill();await Skill();
                    await ShotTest(4,true);
                    await CreatureCmd.SetCurrentHp(foes[0],7);
                    await ShotTest(2,false,true);
                    NHoverTipSet.shouldBlockHoverTips=false;
                    return;
                }
                if(sevenTest){
                    // The lethal cast must exercise ordinary hit cleanup, without a finisher.
                    SkinSettings.Animation=SkinSettings.Never;
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                    var foes=combat.HittableEnemies.ToArray();
                    foreach(var foe in foes){await CreatureCmd.SetMaxHp(foe,200);await CreatureCmd.SetCurrentHp(foe,200);}
                    int Seen(string key)=>BattleEffects.Events.Count(e=>e.Name.StartsWith(key));
                    var resources=player.PlayerCombatState!;
                    async Task Cast(bool upgrade,bool final=false){
                        await PlayerCmd.GainStars(7,player);
                        await Add<SevenStars>();
                        var card=hand.Cards.OfType<SevenStars>().Single();
                        if(upgrade)CardCmd.Upgrade(card);
                        int hits=Seen("seven contact"),breaks=Seen("seven break"),launch=Seen("seven launch");
                        int stars=resources.Stars,energy=resources.Energy;
                        if(final){
                            if(!card.TryManualPlay(null))throw new Exception("Rejected final Seven Stars");
                            await Wait(3);
                        }else await Play<SevenStars>();
                        int expected=final?2:7;
                        GD.Print($"[test] seven upgraded={upgrade} hits={Seen("seven contact")-hits} breaks={Seen("seven break")-breaks} hp={foes[0].CurrentHp},{foes[1].CurrentHp} stars={stars-resources.Stars} energy={energy-resources.Energy}");
                        if(Seen("seven launch")-launch!=expected||Seen("seven contact")-hits!=expected||
                           Seen("seven break")-breaks!=expected-1||layer.FindChild("SevenSky",true,false)!=null)
                            throw new Exception("Seven Stars count or cleanup");
                        if(!final&&(stars-resources.Stars!=7||energy-resources.Energy!=(upgrade?1:2)))
                            throw new Exception("Seven Stars cost");
                    }
                    await Cast(false);
                    if(foes.Any(n=>n.CurrentHp!=151))throw new Exception("Seven Stars area damage");
                    await CreatureCmd.SetCurrentHp(foes[1],10);
                    await Cast(true);
                    if(foes[1].IsAlive||foes[0].CurrentHp!=102)throw new Exception("Seven Stars early kill");
                    await CreatureCmd.SetCurrentHp(foes[0],10);
                    await Cast(false,true);
                    if(foes[0].IsAlive)throw new Exception("Seven Stars last kill");
                    NHoverTipSet.shouldBlockHoverTips=false;
                    return;
                }
                if(dotTest){
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                    foreach(var foe in combat.HittableEnemies){await CreatureCmd.SetMaxHp(foe,100);await CreatureCmd.SetCurrentHp(foe,100);}
                    async Task Attack<T>(bool upgrade,bool other) where T:CardModel{
                        await Add<T>();
                        var card=hand.Cards.OfType<T>().Single();
                        if(upgrade)CardCmd.Upgrade(card);
                        var enemies=combat.HittableEnemies.OrderByDescending(c=>c.CurrentHp).ToArray();
                        var victim=enemies[other?1:0];
                        int hp=victim.CurrentHp,total=enemies.Sum(c=>c.CurrentHp),cards=hand.Cards.Count,damage=card.DynamicVars.Damage.IntValue;
                        await Play<T>(true,other);
                        GD.Print($"[test] dot {card.Id.Entry} upgraded={upgrade} hp={hp}->{victim.CurrentHp} hand={cards}->{hand.Cards.Count}");
                        if(hp-victim.CurrentHp!=damage||total-enemies.Sum(c=>c.CurrentHp)!=damage||
                           hand.Cards.Count!=cards-(card is MinionStrike?0:1)||layer.FindChild("WhiteDot",true,false)!=null)
                            throw new Exception("Dot damage, draw or cleanup");
                    }
                    await Attack<MinionStrike>(false,false);
                    await Attack<MinionDiveBomb>(false,false);
                    await Add<MinionSacrifice>();await Play<MinionSacrifice>();
                    if(hero.Block!=7||BattleEffects.Events.Count(e=>e.Name=="guard")!=1)throw new Exception("Sacrifice guard");
                    await Attack<MinionStrike>(true,true);
                    await Attack<MinionDiveBomb>(true,false);
                    if(BattleEffects.Events.Count(e=>e.Name.StartsWith("dot contact"))!=4||
                       BattleEffects.Events.Count(e=>e.Name.StartsWith("play dispatch"))!=5)throw new Exception("Dot count");
                    NHoverTipSet.shouldBlockHoverTips=false;
                    return;
                }
                if(bladeTest){
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                    var foes=combat.HittableEnemies.ToArray();
                    foreach(var foe in foes){await CreatureCmd.SetMaxHp(foe,900);await CreatureCmd.SetCurrentHp(foe,900);}
                    void Check(int n){
                        int actual=layer.FindChildren("OrbitBlade*","Sprite2D",true,false).Count(x=>((Sprite2D)x).Visible);
                        GD.Print($"[test] blades expected={n} actual={actual}");
                        if(actual!=n)throw new Exception("Orbit count mismatch");
                    }
                    await Add<WroughtInWar>();await Play<WroughtInWar>(true);Check(1);
                    var blade=hand.Cards.OfType<SovereignBlade>().Single();
                    async Task Strike(bool area,int hits){
                        if(blade.Pile!=hand)await CardPileCmd.Add(blade,PileType.Hand);
                        await Wait(.4);
                        var hp=foes.Select(f=>f.CurrentHp).ToArray();
                        int prior=BattleEffects.Events.Count(e=>e.Name=="blade contact");
                        await Play<SovereignBlade>(!area);
                        int damage=blade.DynamicVars.Damage.IntValue*hits;
                        var loss=foes.Select((f,i)=>hp[i]-f.CurrentHp).ToArray();
                        GD.Print($"[test] blade area={area} hits={hits} expected={damage} loss={string.Join(',',loss)}");
                        if(loss.Sum()!=damage*(area?foes.Length:1)||area&&loss.Any(x=>x!=damage)||
                           BattleEffects.Events.Count(e=>e.Name=="blade contact")!=prior+1)
                            throw new Exception("Blade damage or animation count");
                    }
                    await Strike(false,1);
                    await Add<WroughtInWar>();await Play<WroughtInWar>(true);Check(1);
                    await Add<Bulwark>();await Play<Bulwark>();Check(2);
                    foreach(var (amount,count) in new[]{(6,3),(20,4),(20,5)}){
                        await ForgeCmd.Forge(amount,player,null);await Wait(1.35);Check(count);
                    }
                    await Add<SwordSage>();await Play<SwordSage>();
                    await Strike(false,2);Check(5);
                    await Add<SeekingEdge>();await Play<SeekingEdge>();Check(5);
                    await Strike(true,2);Check(5);
                    await Add<SovereignBlade>();await Wait(1);Check(5);
                    var extra=hand.Cards.OfType<SovereignBlade>().Single();
                    await CardPileCmd.Add(blade,PileType.Exhaust);await Wait(1);Check(1);
                    await CardPileCmd.Add(extra,PileType.Exhaust);await Wait(1);Check(0);
                    await CardPileCmd.Add(blade,PileType.Hand);await Wait(1.8);Check(5);
                    NHoverTipSet.shouldBlockHoverTips=false;
                    var hover=(Control)layer.FindChild("BladeHover",true,false)!;
                    hover.EmitSignal(Control.SignalName.MouseEntered);await Wait(.55);
                    hover.EmitSignal(Control.SignalName.MouseExited);
                    if(!BattleEffects.Events.Any(e=>e.Name=="blade hover"))throw new Exception("Missing blade hover");
                    await CreatureCmd.SetCurrentHp(foes[0],10);
                    int priorHp=foes[1].CurrentHp;
                    await Play<SovereignBlade>();
                    if(foes[0].IsAlive||priorHp-foes[1].CurrentHp!=174)throw new Exception("Early kill replay");
                    Check(5);
                    await CardPileCmd.Add(blade,PileType.Hand);await Wait(.4);
                    await CreatureCmd.SetCurrentHp(foes[1],10);
                    if(!blade.TryManualPlay(null))throw new Exception("Rejected final blade");
                    await Wait(2.5);
                    if(foes[1].IsAlive)throw new Exception("Final enemy survived");
                    if(BattleEffects.Events.Count(e=>e.Name=="blade spark replaced")!=11 ||
                       BattleEffects.Events.Count(e=>e.Name=="play sweep SovereignBlade")!=5 ||
                       BattleEffects.Events.Count(e=>e.Name=="blade return")!=5)
                        throw new Exception("Unexpected blade sparks, sweeps or returns");
                    GD.Print("[test] blade early kill and last enemy passed");
                    return;
                }
                if(guardTest){
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                    int Count(string name)=>BattleEffects.Events.Count(e=>e.Name==name);
                    void Check(string stage,int count,int amount){
                        GD.Print($"[test] guard {stage} events={Count("guard")} matched={Count("matched block sprite")} block={hero.Block}");
                        if(Count("guard")!=count||Count("matched block sprite")!=count||hero.Block!=amount||
                           layer.FindChild("GuardFront",true,false)!=null||layer.FindChild("GuardBack",true,false)!=null||
                           layer.FindChild("ParticleWallFront",true,false)!=null||layer.FindChild("ParticleWallBack",true,false)!=null||
                           layer.FindChild("ReflectGlass",true,false)!=null||layer.FindChild("ReflectRay",true,false)!=null||
                           layer.FindChild("BulwarkFront",true,false)!=null||layer.FindChild("WallFigure",true,false)!=null)
                            throw new Exception("Guard mismatch "+stage);
                    }
                    if(System.Environment.GetEnvironmentVariable("GPT_REGENT_COSMIC")=="1"){
                        var top=combat.CreateCard<Finesse>(player);
                        await CardPileCmd.AddGeneratedCardToCombat(top,PileType.Discard,player);
                        await Add<CosmicIndifference>();await Play<CosmicIndifference>();
                        Check("cosmic",1,6);
                        foreach(var name in new[]{"WritingFront","WritingRear"})
                            if(action.GetNodeOrNull<Sprite2D>(name) is {} fx && (fx.Visible||fx.Texture!=null))
                                throw new Exception("Writing FX not cleared "+name);
                        if(Count("play writing CosmicIndifference")!=1||Count("play guard CosmicIndifference")!=0||
                           !orb.Visible||action.Visible||player.PlayerCombatState!.DrawPile.Cards.First()!=top)
                            throw new Exception("Cosmic Indifference writing or draw pile");
                        GD.Print("[test] cosmic restored orrery and placed Finesse on top");
                        NHoverTipSet.shouldBlockHoverTips=false;
                        return;
                    }
                    if(System.Environment.GetEnvironmentVariable("GPT_REGENT_INVINCIBLE")=="1"){
                        void CheckWings(){
                            if(Count("play guard IAmInvincible")!=0||!orb.Visible||action.Visible||
                               layer.FindChild("MantleBack",true,false)!=null||layer.FindChild("MantleFront",true,false)!=null)
                                throw new Exception("IAmInvincible motion or cleanup");
                        }
                        await Add<IAmInvincible>();await Play<IAmInvincible>();
                        Check("invincible",1,10);CheckWings();
                        await Add<IAmInvincible>();
                        var auto=hand.Cards.OfType<IAmInvincible>().Single();
                        CardCmd.Upgrade(auto);
                        await CardPileCmd.Add(auto,PileType.Draw,CardPilePosition.Top);
                        await auto.AfterAutoPostPlayPhaseEntered(new ThrowingPlayerChoiceContext(),player);
                        await Wait(2.1);Check("invincible automatic",2,23);CheckWings();
                        if(Count("mantle manual")!=1||Count("mantle automatic")!=1)
                            throw new Exception("IAmInvincible dispatch");
                        if(System.Environment.GetEnvironmentVariable("GPT_REGENT_INVINCIBLE_VOID")=="1"){
                            await PlayerCmd.GainEnergy(5,player);
                            int startRound=combat.RoundNumber;
                            await Add<VoidForm>();await Play<VoidForm>();
                            var persistent=layer.GetNode<Node2D>("VoidWings");
                            for(int i=0;i<180&&(combat.RoundNumber==startRound||!persistent.Visible);i++)await Wait(.1);
                            await Wait(1.6);
                            int left=persistent.GetMeta("remaining").AsInt32();
                            if(left!=2)throw new Exception("Void Form not ready");
                            await Add<IAmInvincible>();await Play<IAmInvincible>();CheckWings();
                            if(Count("mantle manual")!=2||!persistent.Visible||persistent.Modulate.A<.99f||
                               persistent.GetMeta("remaining").AsInt32()!=left-1)
                                throw new Exception("Void Form did not resume after mantle");
                            GD.Print("[test] mantle restored Void Form 2 -> 1");
                        }
                        NHoverTipSet.shouldBlockHoverTips=false;
                        return;
                    }
                    if(System.Environment.GetEnvironmentVariable("GPT_REGENT_REFLECT")=="1"){
                        await PlayerCmd.GainStars(6,player);
                        var source=combat.HittableEnemies.First();
                        int hpBefore=hero.CurrentHp,enemyBefore=source.CurrentHp;
                        await Add<Reflect>();await Play<Reflect>();Check("reflect",1,15);
                        if(Count("reflect E")!=1||Count("reflect return")!=0||!hero.HasPower<ReflectPower>())
                            throw new Exception("Reflect cast");
                        await Damage(6);await Wait(.83);Check("reflected full",1,9);
                        if(Count("reflect return")!=1||Count("hurt")!=0||hero.CurrentHp!=hpBefore||source.CurrentHp!=enemyBefore-6)
                            throw new Exception("Reflect full block");
                        await CreatureCmd.Damage(new ThrowingPlayerChoiceContext(),hero,2,ValueProp.Unpowered,source);
                        await Wait(.6);Check("unpowered",1,7);
                        if(Count("reflect return")!=1||source.CurrentHp!=enemyBefore-6)throw new Exception("False reflect");
                        await Damage(10);await Wait(1.2);Check("reflected partial",1,0);
                        if(Count("reflect return")!=2||hero.CurrentHp!=hpBefore-3||source.CurrentHp!=enemyBefore-13)
                            throw new Exception("Reflect partial block");
                        await Add<Reflect>();CardCmd.Upgrade(hand.Cards.OfType<Reflect>().First());
                        await Play<Reflect>();Check("reflect plus",2,20);
                        await Damage(2);await Damage(3);await Wait(.8);Check("reflect twice",2,15);
                        if(Count("reflect return")!=4||source.CurrentHp!=enemyBefore-18||Count("play guard Reflect")!=2)
                            throw new Exception("Reflect consecutive");
                        await PowerCmd.Remove<ReflectPower>(hero);await Damage(2);await Wait(.65);
                        Check("after reflect",2,13);
                        if(Count("reflect return")!=4||Count("reflect star launch")!=4||Count("reflect star contact")!=4||
                           Count("reflect star cleanup")!=4||layer.FindChild("DustTrail",true,false)!=null||
                           layer.FindChild("DustImpact",true,false)!=null)throw new Exception("Reflected star lifecycle");
                        NHoverTipSet.shouldBlockHoverTips=false;
                        return;
                    }
                    if(System.Environment.GetEnvironmentVariable("GPT_REGENT_BULWARK")=="1"){
                        await PlayerCmd.SetEnergy(6,player);
                        for(int n=1;n<=2;n++){
                            await Add<Bulwark>();
                            if(n==2)CardCmd.Upgrade(hand.Cards.OfType<Bulwark>().First());
                            await Play<Bulwark>();
                            Check("bulwark "+n,n,n==1?12:27);
                            int expectedDamage=n==1?20:33;
                            if(Count("bulwark A2")!=n||Count("play guard Bulwark")!=n||
                               hand.Cards.OfType<SovereignBlade>().Single().DynamicVars.Damage.IntValue!=expectedDamage||
                               Count($"blade forge damage={expectedDamage} count={n}")==0)
                                throw new Exception("Bulwark dispatch or forge "+n);
                        }
                        await PlayerCmd.GainStars(2,player);
                        await Add<ParticleWall>();await Play<ParticleWall>();Check("particle after bulwark",3,36);
                        await Play<DefendRegent>();Check("basic after walls",4,41);
                        if(Count("particle wall B")!=1||Count("bulwark A2")!=2)throw new Exception("Guard dispatch");
                        NHoverTipSet.shouldBlockHoverTips=false;
                        return;
                    }
                    await PlayerCmd.GainStars(10,player);
                    await Play<DefendRegent>();Check("basic",1,5);
                    int guardHp=hero.CurrentHp;
                    await Damage(2);await Wait(.7);
                    if(hero.CurrentHp!=guardHp||Count("hurt")!=0)throw new Exception("Full block");
                    await CreatureCmd.GainBlock(hero,0,ValueProp.Unpowered,null);
                    await CreatureCmd.GainBlock(combat.HittableEnemies.First(),3,ValueProp.Unpowered,null);
                    Check("absorbed, zero, enemy",1,3);
                    int stars=player.PlayerCombatState!.Stars;
                    await Add<GatherLight>();await Play<GatherLight>();Check("gather",2,11);
                    if(player.PlayerCombatState.Stars!=stars+1)throw new Exception("Gather stars");
                    await Add<ChildOfTheStars>();await Play<ChildOfTheStars>();Check("power only",2,11);
                    await Add<GuidingStar>();await Play<GuidingStar>(true);Check("passive during attack",3,13);
                    await Add<CloakOfStars>();await Play<CloakOfStars>();Check("passive plus direct",5,22);
                    if(Count("guard refresh")==0)throw new Exception("No shield refresh");
                    await Add<MinionSacrifice>();await Play<MinionSacrifice>();Check("minion",6,29);
                    await Add<Glitterstream>();await Play<Glitterstream>();Check("immediate",7,40);
                    int round=combat.RoundNumber;
                    PlayerCmd.EndTurn(player,false);
                    for(int i=0;i<240&&(combat.RoundNumber==round||Count("guard")<8);i++)await Wait(.1);
                    await Wait(1.3);Check("next turn",8,5);
                    await Add<DefendRegent>();
                    await CardCmd.AutoPlay(new ThrowingPlayerChoiceContext(),hand.Cards.OfType<DefendRegent>().First(),null);
                    await Wait(1.4);Check("automatic defend",9,10);
                    var poses=BattleEffects.Events.Select(e=>e.Name).Where(n=>n.StartsWith("play ")).ToArray();
                    if(!poses.SequenceEqual(new[]{"play guard DefendRegent","play guard GatherLight","play power ChildOfTheStars",
                        "play attack GuidingStar","play guard CloakOfStars","play dispatch MinionSacrifice","play guard Glitterstream"}))
                        throw new Exception("Unexpected guard actions "+string.Join(", ",poses));
                    await PlayerCmd.GainStars(4,player);
                    await Add<ParticleWall>();
                    for(int n=1;n<=2;n++){
                        await Play<ParticleWall>();
                        // 9 direct plus 2 per star spent from Child of the Stars.
                        Check("particle wall "+n,9+2*n,10+13*n);
                        if(Count("particle wall B")!=n||Count("play guard ParticleWall")!=n||
                           !hand.Cards.OfType<ParticleWall>().Any())throw new Exception("Particle wall dispatch or return");
                    }
                    NHoverTipSet.shouldBlockHoverTips=false;
                    return;
                }
                if(royalTest){
                    foreach(var n in combat.HittableEnemies.ToArray()){
                        await CreatureCmd.SetMaxHp(n,200);await CreatureCmd.SetCurrentHp(n,200);
                    }
                    var resources=player.PlayerCombatState!;
                    async Task Check<T>(bool upgrade,int damage,bool lethal=false) where T:CardModel{
                        await Add<T>();
                        var card=hand.Cards.OfType<T>().Single();
                        if(upgrade)CardCmd.Upgrade(card);
                        if(card is KinglyPunch or KinglyKick){
                            await CardPileCmd.Add(card,PileType.Draw,CardPilePosition.Top);
                            await CardPileCmd.Draw(new ThrowingPlayerChoiceContext(),player);
                        }
                        var foes=combat.HittableEnemies.OrderByDescending(c=>c.CurrentHp).ToArray();
                        if(lethal)await CreatureCmd.SetCurrentHp(foes[1],damage);
                        var target=foes[lethal?1:0];var other=foes[lethal?0:1];
                        int hp=target.CurrentHp,untouched=other.CurrentHp,start=BattleEffects.Events.Count;
                        var stars=resources.Stars;var energy=resources.Energy;
                        await Play<T>(true,lethal);
                        var events=BattleEffects.Events.Skip(start).Select(e=>e.Name).ToArray();
                        GD.Print($"[test] royal {typeof(T).Name} upgrade={upgrade} hp={hp}->{target.CurrentHp} stars={resources.Stars-stars} cost={energy-resources.Energy}");
                        if(hp-target.CurrentHp!=damage||other.CurrentHp!=untouched||resources.Stars-stars!=(lethal?5:0)||
                           (card is KinglyKick&&energy-resources.Energy!=3)||
                           events.Count(e=>e.StartsWith("landing enemies=1 "))!=1||events.Count(e=>e.StartsWith("landing contact "))!=1||
                           layer.FindChild("LandingField",true,false)!=null||combatArt.Modulate.A!=1||orb.Modulate.A!=1)
                            throw new Exception("Single-target landing "+typeof(T).Name);
                    }
                    await Check<KnockoutBlow>(false,30);
                    await Check<KinglyPunch>(false,12);
                    await Check<KinglyKick>(false,27);
                    await Check<KinglyPunch>(true,16);
                    await Check<KinglyKick>(true,35);
                    await Check<KnockoutBlow>(true,38,true);
                    await Add<DefendRegent>();await Play<DefendRegent>();
                    return;
                }
                if(breathTest){
                    if(System.Environment.GetEnvironmentVariable("GPT_REGENT_HIDE_PLAYED")=="1")
                        MegaCrit.Sts2.Core.Nodes.Rooms.NCombatRoom.Instance!.Ui.PlayContainer.Modulate=Colors.Transparent;
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                    foreach(var n in combat.HittableEnemies.ToArray()){
                        await CreatureCmd.SetMaxHp(n,200);await CreatureCmd.SetCurrentHp(n,200);
                    }
                    await PlayerCmd.GainStars(12,player);
                    async Task CheckBreath<T>(bool upgrade,int damage,int energy) where T:CardModel{
                        await Add<T>();
                        if(upgrade)CardCmd.Upgrade(hand.Cards.OfType<T>().Single());
                        var foes=combat.HittableEnemies.OrderByDescending(c=>c.CurrentHp).ToArray();
                        int hp=foes[0].CurrentHp,other=foes[1].CurrentHp,start=BattleEffects.Events.Count;
                        await Play<T>(true);
                        var events=BattleEffects.Events.Skip(start).Select(e=>e.Name).ToArray();
                        int power=hero.GetPowerAmount<EnergyNextTurnPower>();
                        GD.Print($"[test] breath {typeof(T).Name} upgrade={upgrade} hp={hp}->{foes[0].CurrentHp} energyNext={power}");
                        if(hp-foes[0].CurrentHp!=damage||foes[1].CurrentHp!=other||power!=energy||
                           events.Count(e=>e.StartsWith("breath burst "))!=1||events.Count(e=>e.StartsWith("breath damage "))!=1||
                           layer.FindChild("BreathField",true,false)!=null||combatArt.Modulate.A!=1||orb.Modulate.A!=1)
                            throw new Exception("Breath damage, energy, count or cleanup");
                    }
                    await CheckBreath<Hegemony>(false,15,2);
                    await CheckBreath<Devastate>(false,35,2);
                    await CheckBreath<Devastate>(true,45,2);
                    await CheckBreath<Hegemony>(true,18,5);
                    await Add<DefendRegent>();await Play<DefendRegent>();
                    NHoverTipSet.shouldBlockHoverTips=false;
                    return;
                }
                if(lanceTest){
                    if(System.Environment.GetEnvironmentVariable("GPT_REGENT_HIDE_PLAYED")=="1")
                        MegaCrit.Sts2.Core.Nodes.Rooms.NCombatRoom.Instance!.Ui.PlayContainer.Modulate=Colors.Transparent;
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                    foreach(var n in combat.HittableEnemies.ToArray()){
                        await CreatureCmd.SetMaxHp(n,500);await CreatureCmd.SetCurrentHp(n,500);
                    }
                    await PlayerCmd.GainStars(20,player);
                    async Task Check<T>(int x,bool upgrade,bool other,int hits,int damage) where T:CardModel {
                        await PlayerCmd.SetEnergy(x,player);
                        await Add<T>();
                        if(upgrade)CardCmd.Upgrade(hand.Cards.OfType<T>().Single());
                        var foe=combat.HittableEnemies.OrderByDescending(c=>c.CurrentHp).Skip(other?1:0).First();
                        int hp=foe.CurrentHp,start=BattleEffects.Events.Count;
                        await Play<T>(true,other);
                        var events=BattleEffects.Events.Skip(start).Select(e=>e.Name).ToArray();
                        GD.Print($"[test] lance x={x} upgraded={upgrade} hp={hp}->{foe.CurrentHp}");
                        if(hp-foe.CurrentHp!=damage ||
                           events.Count(e=>e.StartsWith("lance hit "))!=hits ||
                           events.Count(e=>e.StartsWith("lance finish "))!=1 ||
                           layer.FindChild("LanceSky",true,false)!=null)
                            throw new Exception("Lance damage, count or cleanup "+typeof(T).Name);
                    }
                    await Check<CrescentSpear>(2,false,false,1,12);
                    await Check<CrescentSpear>(2,true,true,1,17);
                    await Check<HeavenlyDrill>(3,false,false,3,24);
                    await Check<HeavenlyDrill>(4,false,true,8,64);
                    await Check<HeavenlyDrill>(12,true,false,24,240);
                    await CreatureCmd.SetCurrentHp(combat.HittableEnemies.OrderBy(c=>c.CurrentHp).First(),15);
                    await Check<HeavenlyDrill>(12,false,true,2,15);
                    NHoverTipSet.shouldBlockHoverTips=false;
                    return;
                }
                if(hammerTest){
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                    foreach(var n in combat.HittableEnemies.ToArray()){await CreatureCmd.SetMaxHp(n,200);await CreatureCmd.SetCurrentHp(n,200);}
                    foreach(bool upgraded in new[]{false,true}){
                        await Add<WroughtInWar>();
                        if(upgraded)CardCmd.Upgrade(hand.Cards.OfType<WroughtInWar>().Single());
                        await Play<WroughtInWar>(true);
                        int blade=hand.Cards.OfType<SovereignBlade>().Single().DynamicVars.Damage.IntValue;
                        await Add<BeatIntoShape>();
                        if(upgraded)CardCmd.Upgrade(hand.Cards.OfType<BeatIntoShape>().Single());
                        await Play<BeatIntoShape>(true,!upgraded);
                        int after=hand.Cards.OfType<SovereignBlade>().Single().DynamicVars.Damage.IntValue;
                        GD.Print($"[test] hammer blade {blade}->{after}");
                        if(after<=blade)throw new Exception("Missing forge");
                    }
                    await Add<Finesse>();
                    foreach(bool upgraded in new[]{false,true}){
                        await Add<HeirloomHammer>();
                        if(upgraded)CardCmd.Upgrade(hand.Cards.OfType<HeirloomHammer>().Single());
                        int count=hand.Cards.OfType<Finesse>().Count();
                        await Play<HeirloomHammer>(true,upgraded);
                        if(hand.Cards.OfType<Finesse>().Count()!=count+1)throw new Exception("Missing copy");
                        GD.Print("[test] hammer copies ",count);
                    }
                    NHoverTipSet.shouldBlockHoverTips=false;
                    return;
                }
                if(radiateTest){
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                    var foes=combat.HittableEnemies.ToArray();
                    foreach(var n in foes){await CreatureCmd.SetMaxHp(n,200);await CreatureCmd.SetCurrentHp(n,200);}
                    int Seen(string key)=>BattleEffects.Events.Count(e=>e.Name.StartsWith(key));
                    async Task Burst(int hits,bool upgraded,int targets){
                        await Add<Radiate>();
                        var card=hand.Cards.OfType<Radiate>().First();
                        if(upgraded)CardCmd.Upgrade(card);
                        var count=(MegaCrit.Sts2.Core.Localization.DynamicVars.CalculatedVar)card.DynamicVars["CalculatedHits"];
                        int gain=hits-(int)count.Calculate(null);
                        if(gain>0)await PlayerCmd.GainStars(gain,player);
                        if(count.Calculate(null)!=hits)throw new Exception("Unexpected Radiate setup");
                        int stars=player.PlayerCombatState!.Stars,starts=Seen("pulse start"),waves=Seen("pulse impact"),
                            winds=Seen("pulse windup"),contacts=Seen("pulse target"),hp=foes[0].CurrentHp;
                        await Play<Radiate>();
                        GD.Print($"[test] radiate hits={Seen("pulse impact")-waves} targets={Seen("pulse target")-contacts} hp={foes[0].CurrentHp} stars={player.PlayerCombatState.Stars}");
                        if(Seen("pulse start")-starts!=(hits>0?1:0)||Seen("pulse windup")-winds!=hits||
                           Seen("pulse impact")-waves!=hits||Seen("pulse target")-contacts!=targets||
                           player.PlayerCombatState.Stars!=stars||hp-foes[0].CurrentHp!=hits*(upgraded?4:3)||
                           layer.FindChild("PulseSky",true,false)!=null||layer.FindChild("PulseTrail",true,false)!=null)
                            throw new Exception("Radiate count, damage, cost or cleanup");
                    }
                    await Burst(4,false,8);
                    await Burst(8,true,16);
                    if(foes[1].CurrentHp!=156)throw new Exception("Second Radiate target");
                    await CreatureCmd.SetCurrentHp(foes[1],5);
                    await Burst(8,false,10);
                    if(foes[1].IsAlive)throw new Exception("Expected defeat on wave two");
                    int round=combat.RoundNumber;
                    PlayerCmd.EndTurn(player,false);
                    for(int i=0;i<220&&combat.RoundNumber==round;i++)await Wait(.1);
                    await Wait(1);
                    await Burst(0,false,0);
                    NHoverTipSet.shouldBlockHoverTips=false;return;
                }
                if(pulseTest){
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                    var foes=combat.HittableEnemies.ToArray();
                    foreach(var n in foes){await CreatureCmd.SetMaxHp(n,200);await CreatureCmd.SetCurrentHp(n,200);}
                    await PlayerCmd.GainStars(20,player);
                    int stars=player.PlayerCombatState!.Stars;
                    int expectedHpPulse=200,loss=0;
                    void Verify(int cost){
                        GD.Print($"[test] pulse hp={string.Join(",",foes.Select(n=>n.CurrentHp))} strength={string.Join(",",foes.Select(n=>n.GetPowerAmount<StrengthPower>()))} stars spent={stars-player.PlayerCombatState.Stars}");
                        if(foes.Any(n=>n.CurrentHp!=expectedHpPulse||n.GetPowerAmount<StrengthPower>()!=-loss||n.GetPowerAmount<DyingStarPower>()!=loss)||
                            player.PlayerCombatState.Stars!=stars-cost||layer.FindChild("PulseSky",true,false)!=null||
                            layer.FindChild("PulseTrail",true,false)!=null)throw new Exception("Pulse result or cleanup");
                    }
                    foreach(bool upgraded in new[]{false,true}){
                        await Add<AstralPulse>();
                        if(upgraded)CardCmd.Upgrade(hand.Cards.OfType<AstralPulse>().Single());
                        await Play<AstralPulse>();expectedHpPulse-=upgraded?16:12;Verify(upgraded?9:3);
                        await Add<DyingStar>();
                        if(upgraded)CardCmd.Upgrade(hand.Cards.OfType<DyingStar>().Single());
                        await Play<DyingStar>();expectedHpPulse-=upgraded?11:9;loss+=upgraded?11:9;Verify(upgraded?12:6);
                    }
                    int Count(string prefix)=>BattleEffects.Events.Count(e=>e.Name.StartsWith(prefix));
                    if(Count("pulse start")!=4||Count("pulse impact")!=6||Count("pulse target")!=12||
                       Count("pulse caster trail")!=6||Count("pulse slash replaced")!=4)throw new Exception("Pulse count");
                    int round=combat.RoundNumber;
                    PlayerCmd.EndTurn(player,false);
                    for(int i=0;i<220&&combat.RoundNumber==round;i++)await Wait(.1);
                    if(combat.RoundNumber==round||foes.Any(n=>n.GetPowerAmount<DyingStarPower>()!=0||n.GetPowerAmount<StrengthPower>()!=0))
                        throw new Exception("Temporary strength restoration");
                    GD.Print("[test] pulse strength restored");
                    await Wait(1);
                    await CreatureCmd.Kill(foes[1]);await Wait(.9);
                    await PlayerCmd.GainEnergy(5,player);await PlayerCmd.GainStars(6,player);
                    await Add<AstralPulse>();await Play<AstralPulse>();
                    if(Count("pulse impact")!=8||Count("pulse target")!=14||Count("pulse caster trail")!=8||
                       layer.FindChild("PulseSky",true,false)!=null)throw new Exception("Single enemy pulse");
                    GD.Print("[test] pulse single enemy passed");
                    NHoverTipSet.shouldBlockHoverTips=false;await Wait(.7);return;
                }
                if(riftTest){
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                    var foes=combat.HittableEnemies.ToArray();
                    foreach(var n in foes){await CreatureCmd.SetMaxHp(n,200);await CreatureCmd.SetCurrentHp(n,200);}
                    await PlayerCmd.GainStars(10,player);
                    int stars=player.PlayerCombatState!.Stars;
                    int initial=hand.Cards.Count;
                    await Add<PhotonCut>();await Play<PhotonCut>(true);
                    if(foes[0].CurrentHp!=190||hand.Cards.Count!=initial)throw new Exception("Photon damage or draw");
                    GD.Print("[test] rift photon hp=",foes[0].CurrentHp);
                    await Add<GammaBlast>();await Play<GammaBlast>(true);
                    if(foes[1].CurrentHp!=187||foes[1].GetPowerAmount<WeakPower>()!=2||
                       foes[1].GetPowerAmount<VulnerablePower>()!=2||player.PlayerCombatState.Stars!=stars-3)
                        throw new Exception("Gamma damage, debuffs or cost");
                    GD.Print("[test] rift gamma hp=187 weak=2 vulnerable=2 cost=3");
                    await Add<Bombardment>();
                    var bomb=hand.Cards.OfType<Bombardment>().Single();
                    await Play<Bombardment>(true);
                    if(foes[0].CurrentHp!=172||bomb.Pile?.Type!=PileType.Exhaust)throw new Exception("Manual bombardment");
                    GD.Print("[test] rift bombardment hp=172 exhausted");
                    PlayerCmd.EndTurn(player,false);
                    for(int i=0;i<240&&BattleEffects.Events.Count(e=>e.Name=="bombardment blunt replaced")<2;i++)await Wait(.1);
                    await Wait(2);
                    GD.Print("[test] rift after next turn hp=",foes[0].CurrentHp,",",foes[1].CurrentHp);
                    if(BattleEffects.Events.Count(e=>e.Name=="bombardment missile hidden")!=2||
                       BattleEffects.Events.Count(e=>e.Name=="bombardment blunt replaced")!=2||
                       BattleEffects.Events.Count(e=>e.Name.StartsWith("bombardment contact"))!=2||
                       BattleEffects.Events.Count(e=>e.Name.StartsWith("rift contact"))!=2||
                       foes.Sum(n=>n.CurrentHp)>=359||bomb.Pile?.Type!=PileType.Exhaust||layer.FindChild("RiftSky",true,false)!=null||
                       layer.FindChild("Bombard",true,false)!=null||!body.Visible||!orb.Visible||action.Visible)
                        throw new Exception("Replay, count or cleanup");
                    NHoverTipSet.shouldBlockHoverTips=false;
                    return;
                }
                if(starTest){
                    NHoverTipSet.Clear();NHoverTipSet.shouldBlockHoverTips=true;
                    foreach(var n in combat.HittableEnemies.ToArray()){await CreatureCmd.SetMaxHp(n,200);await CreatureCmd.SetCurrentHp(n,200);}
                    await PlayerCmd.GainStars(10,player);
                    int stars=player.PlayerCombatState!.Stars;
                    await Add<ShiningStrike>();await Play<ShiningStrike>(true);
                    await Add<SolarStrike>();await Play<SolarStrike>(true);
                    if(player.PlayerCombatState.Stars<=stars)throw new Exception("Missing star gain");
                    await Add<MakeItSo>();await Play<MakeItSo>(true);
                    await Add<GuidingStar>();await Play<GuidingStar>(true);
                    if(hero.GetPowerAmount<DrawCardsNextTurnPower>()!=2)throw new Exception("Guiding draw");
                    await Add<CelestialMight>();await Play<CelestialMight>(true);
                    await Add<CelestialMight>();CardCmd.Upgrade(hand.Cards.OfType<CelestialMight>().Single());
                    await Play<CelestialMight>(true);
                    if(BattleEffects.Events.Count(e=>e.Name.StartsWith("star contact "))!=11||
                       BattleEffects.Events.Count(e=>e.Name=="guiding missile hidden")!=1)throw new Exception("Star count");
                    NHoverTipSet.shouldBlockHoverTips=false;
                    return;
                }
                if(landingTest){
                    // Keep incidental cursor tooltips out of the recording.
                    NHoverTipSet.Clear();
                    NHoverTipSet.shouldBlockHoverTips=true;
                    var foes=combat.HittableEnemies.ToArray();
                    var a=foes[0];var b=foes[1];
                    foreach(var n in foes){await CreatureCmd.SetMaxHp(n,100);await CreatureCmd.SetCurrentHp(n,100);}
                    foreach(bool upgraded in new[]{false,true}){
                        await Add<CrushUnder>();
                        if(upgraded)CardCmd.Upgrade(hand.Cards.OfType<CrushUnder>().Single());
                        await Play<CrushUnder>();
                        int expectedHp=upgraded?83:92,loss=upgraded?3:1;
                        foreach(var enemy in foes){
                            int strength=enemy.GetPowerAmount<StrengthPower>();
                            GD.Print($"[test] crush upgraded={upgraded} hp={enemy.CurrentHp} strength={strength}");
                            if(enemy.CurrentHp!=expectedHp||strength!=-loss||enemy.GetPowerAmount<CrushUnderPower>()!=loss)
                                throw new Exception("Crush Under damage or temporary strength");
                        }
                    }
                    if(BattleEffects.Events.Count(e=>e.Name=="crush spikes replaced")!=4||hand.Cards.OfType<Debris>().Any())
                        throw new Exception("Crush Under effects");
                    await Add<CrashLanding>();await Add<CrashLanding>();
                    int before=hand.Cards.Count;
                    await Play<CrashLanding>();
                    int debris=hand.Cards.OfType<Debris>().Count();
                    GD.Print($"[test] landing pair hp={a.CurrentHp},{b.CurrentHp} hand={hand.Cards.Count} debris={debris}");
                    if(a.CurrentHp!=62||b.CurrentHp!=62||hand.Cards.Count!=CardPile.MaxCardsInHand||
                       debris!=CardPile.MaxCardsInHand-before+1)throw new Exception("Pair damage or debris");
                    await CreatureCmd.Kill(b);await Wait(.9);
                    await Play<CrashLanding>();
                    GD.Print($"[test] landing single hp={a.CurrentHp} debris={hand.Cards.OfType<Debris>().Count()}");
                    if(a.CurrentHp!=41||hand.Cards.OfType<Debris>().Count()!=debris+1||
                       BattleEffects.Events.Count(e=>e.Name.StartsWith("landing contact"))!=4||
                       layer.FindChild("LandingField",true,false)!=null||layer.FindChild("LandingCaster",true,false)!=null||
                       combatArt.Modulate.A!=1||orb.Modulate.A!=1||layer.GetNode<Node2D>("Shadow").Modulate.A!=1)throw new Exception("Single or cleanup");
                    await Play<DefendRegent>();
                    if(hero.Block!=5)throw new Exception("Follow-up guard");
                    PlayerCmd.EndTurn(player,false);
                    for(int i=0;i<180&&a.GetPowerAmount<CrushUnderPower>()!=0;i++)await Wait(.1);
                    await Wait(.6);
                    if(a.GetPowerAmount<StrengthPower>()!=0||a.GetPowerAmount<CrushUnderPower>()!=0)
                        throw new Exception("Temporary strength did not expire");
                    GD.Print("[test] temporary strength restored");
                    return;
                }
                if(rainTest){
                    var foes=combat.HittableEnemies.ToArray();
                    var a=foes[0];var b=foes[1];
                    await CreatureCmd.SetMaxHp(a,250);await CreatureCmd.SetCurrentHp(a,250);
                    await CreatureCmd.SetMaxHp(b,140);await CreatureCmd.SetCurrentHp(b,140);
                    await PlayerCmd.GainStars(20,player);
                    int stars=player.PlayerCombatState!.Stars;
                    void Check(bool ok,string stage){
                        GD.Print("[test] ",stage," hp=",a.CurrentHp,",",b.CurrentHp," stars=",player.PlayerCombatState.Stars);
                        if(!ok)throw new Exception(stage);
                    }
                    await Add<MeteorShower>();await Play<MeteorShower>();
                    Check(a.CurrentHp==236&&b.CurrentHp==126&&player.PlayerCombatState.Stars==stars-2&&
                        foes.All(n=>n.GetPowerAmount<WeakPower>()==2&&n.GetPowerAmount<VulnerablePower>()==2),"area");
                    await Add<CollisionCourse>();await Play<CollisionCourse>(true);
                    Check(a.CurrentHp==221&&hand.Cards.OfType<Debris>().Count()==1,"debris");
                    await Add<FallingStar>();await Play<FallingStar>(true,true);
                    Check(b.CurrentHp==114&&b.GetPowerAmount<WeakPower>()==3&&b.GetPowerAmount<VulnerablePower>()==3,"falling");
                    await Add<Comet>();await Play<Comet>(true);
                    Check(a.CurrentHp==172&&a.GetPowerAmount<WeakPower>()==5&&a.GetPowerAmount<VulnerablePower>()==5,"comet");
                    await Play<StrikeRegent>(true);
                    await Play<DefendRegent>();
                    Check(a.CurrentHp==163&&hero.Block==5,"strike and guard");
                    await CreatureCmd.Kill(b);await Wait(.8);
                    await Add<MeteorShower>();await Play<MeteorShower>();
                    var events=BattleEffects.Events;
                    Check(a.CurrentHp==142&&events.Count(e=>e.Name.StartsWith("meteor contact"))==3&&
                        events.Count(e=>e.Name.StartsWith("star drop contact"))==1&&
                        events.Count(e=>e.Name=="comet missile hidden")==1&&
                        events.Count(e=>e.Name.StartsWith("shower enemies="))==2&&
                        layer.FindChild("RainSky",true,false)==null&&layer.FindChild("Meteor",true,false)==null,"single and cleanup");
                    return;
                }
                await Play<StrikeRegent>(true);
                if(meteorTest){
                    await Add<StrikeRegent>();
                    await Play<StrikeRegent>(true,true);
                    await Play<DefendRegent>();
                    if(hero.Block!=5||BattleEffects.Events.Count(e=>e.Name.StartsWith("star drop contact"))!=2||
                       BattleEffects.Events.Count(e=>e.Name.StartsWith("hit "))!=2)throw new Exception("Strike or guard mismatch");
                    return;
                }
                await Play<DefendRegent>();
                int hp=hero.CurrentHp;
                await Damage(2);await Wait(.6);
                if(hero.CurrentHp!=hp||BattleEffects.Events.Any(e=>e.Name=="hurt"))throw new Exception("Full block");
                await Damage(hero.Block+3);await Wait(.9);
                if(hero.CurrentHp!=hp-3||BattleEffects.Events.Count(e=>e.Name=="hurt")!=1)throw new Exception("Partial block");
                await Add<RefineBlade>();await Play<RefineBlade>();
                await Add<Furnace>();await Play<Furnace>();
                await Play<SovereignBlade>(true);
                // Leave a single legal selection so the game performs the transformation itself.
                await CardPileCmd.RemoveFromCombat(hand.Cards.Skip(1).ToList(),true);
                await Add<Begone>();await Play<Begone>();
                await Play<MinionStrike>(true);
                var seen=BattleEffects.Events.Where(e=>e.Name.StartsWith("play ")).Select(e=>e.Name.Split(' ')[1]);
                // Skills commit before the VFX event log. Require the visible v080 pose as well.
                if(!seen.SequenceEqual(expected.Where(n=>n!="skill"))||expected.Any(n=>!shown.Contains(n)))
                    throw new Exception($"Motion mismatch events={string.Join(",",seen)} shown={string.Join(",",shown)}");
                GD.Print("[test] cards passed, preparing natural enemy turn");
                await Damage(hero.CurrentHp+hero.Block-1);await Wait(1);
                if(hero.CurrentHp!=1)throw new Exception("Death setup");
                PlayerCmd.EndTurn(player,false);
                for(int i=0;i<180&&!BattleEffects.Events.Any(e=>e.Name=="death end");i++)await Wait(.1);
                if(hero.IsAlive||BattleEffects.Events.Count(e=>e.Name=="death begin")!=1||
                    BattleEffects.Events.Count(e=>e.Name=="death end")!=1)throw new Exception("Death incomplete");
                await Wait(.6);
            }
            using var times=new StreamWriter(Path.Combine(path,"times.txt"));
#if LORD_LOCAL
            using var rigLog=new StreamWriter(Path.Combine(path,"lord.csv"));
            using var pointsLog=new StreamWriter(Path.Combine(path,"joints.csv"));
            rigLog.WriteLine("frame,time,clip,hipX,hipY,tipX,tipY,bootError,stretch,hipStep,tipStep,chestX,chestY,wingError");
#endif
            using var csv=new StreamWriter(Path.Combine(path,"motions.csv"));
            using var sockets=voidTest?new StreamWriter(Path.Combine(path,"wings.csv")):null;
            sockets?.WriteLine("frame,clip,index,x,y,angle,alpha");
            var wingBounds=new Dictionary<string,Rect2>();
            csv.WriteLine("time,hp,block,clip,frame,orbX,orbY");
            var start=Time.GetTicksMsec();
            var skeleton=body.Call("get_skeleton").AsGodotObject();
            float Axis(string bone,string axis)=>skeleton.Call("find_bone",bone).AsGodotObject().Call("get_world_"+axis).AsSingle();
            bool captureFrames=System.Environment.GetEnvironmentVariable("GPT_REGENT_NO_JPG")!="1";
            var cadence=new List<ulong>();
            bool guardCapture=guardTest&&System.Environment.GetEnvironmentVariable("GPT_REGENT_GUARD_CAPTURE")=="1";
            int foldedFrames=0;
            var run=Exercise();
            string previousClip="";
            while(!run.IsCompleted){
                await tree.ToSignal(tree,SceneTree.SignalName.ProcessFrame);
                cadence.Add(Time.GetTicksUsec());
#if VOID_LORD
                BattleEffects.InkSample(frame,tree.Root.GetViewportRid());
#endif
                double t=(Time.GetTicksMsec()-start)/1000.0;
                if(t>(gallery||longHits?220:80))throw new Exception("Timed out");
#if VOID_LORD
                if(voidTest&&System.Environment.GetEnvironmentVariable("GPT_REGENT_GUARD_CAPTURE")=="1")t=frame/40.0;
                else
#endif
                if(guardCapture)t=frame/40.0;
                else if(!gallery && t<frame/40.0)continue;
                if(guardTest && layer.GetNodeOrNull<Node2D>("VoidWings") is {Visible:true} persistent &&
                   layer.FindChild("MantleBack",true,false) is Sprite2D rear){
                    if(rear.Visible==(persistent.Modulate.A>0))
                        throw new Exception("Overlapping or missing Void Form wings at "+frame);
                    if(rear.Visible)foldedFrames++;
                }
                var death=layer.GetNodeOrNull<Sprite2D>("Death");
                string clip="idle";int index=-1;
#if C1_LOCAL
                if(SkinSettings.Alternate && (combatArt==body || body.Modulate.A!=0))
                    throw new Exception("C1 missing or old Spine attachments visible");
#if LORD_LOCAL
                if(!SkinSettings.Alternate && (combatArt==body||body.Modulate.A!=0))throw new Exception("Lord rig missing");
#else
                if(!SkinSettings.Alternate && combatArt!=body)throw new Exception("C1 active on Lord");
#endif
#endif
                if(death!=null){clip=death.Visible?"death":"gone";index=death.GetMeta("frame").AsInt32();}
                else if(layer.FindChild("BreathField",true,false) is Sprite2D beam){clip="breath";index=beam.GetMeta("frame").AsInt32();}
                else if(layer.FindChild("LandingField",true,false) is Sprite2D dragon){clip="landing";index=dragon.GetMeta("frame").AsInt32();
                    if(layer.FindChild("LandingSky",true,false)!=null)throw new Exception("Unexpected landing night");
                    if(index>=90&&(!body.Visible||!orb.Visible||combatArt.Modulate.A!=1||orb.Modulate.A!=1))
                        throw new Exception("Live idle missing on return");}
                else if(action.Visible){
                    clip=action.GetMeta("clip").AsString();index=action.GetMeta("frame").AsInt32();
                    if(guardTest && clip=="writing" && index is >=12 and <=84 &&
                       Godot.FileAccess.FileExists("res://gpt_regent/dome.tsv")){
                        foreach(var name in new[]{"WritingFront","WritingRear"}){
                            var fx=action.GetNode<Sprite2D>(name);
                            if(!fx.IsVisibleInTree()||fx.Texture==null||fx.ShowBehindParent!=(name=="WritingRear"))
                                throw new Exception("Missing or misplaced "+name+" at "+index);
                        }
                    }
                    if(clip is "strike" or "skill"){
                        if(action.GetMeta("orbit_actor").AsInt32()!=(clip=="strike"?69:80))
                            throw new Exception("Wrong real-time actor for "+clip);
                        if(clip=="strike" && previousClip!="strike")strikes++;
                    }
                    shown.Add(clip=="strike"?"attack":clip);
                }
                else if(state.Call("get_num_tracks").AsInt32()>2 && state.Call("get_current",2).AsGodotObject()!=null)clip="hurt";
#if LORD_PACKED
                if(guardTest && clip=="guard" && index>=3){
                    var instrument=SkinSettings.Alternate?action:orb;
                    if(!instrument.IsVisibleInTree()||instrument.Texture==null)
                        throw new Exception("Missing guard orrery at "+index);
                    if(!SkinSettings.Alternate && !orb.RegionEnabled){
                        var size=orb.Texture.GetSize();
                        if((orb.Offset+size*.5f).Length()>.1f||size.X*orb.Scale.X>123)
                            throw new Exception("Guard orrery origin or size at "+index);
                    }
                    if((layer.FindChild("ParticleWallFront",true,false)??layer.FindChild("BulwarkFront",true,false)??
                       layer.FindChild("ReflectGlass",true,false)) is CanvasItem wall &&
                       !instrument.IsGreaterThan(wall))throw new Exception("Wall covers orrery at "+index);
                }
#endif
                float expectedTime=previousClip switch {
                    "guard"=>10.08f,"power" or "powerBody"=>10.78f,
                    "command"=>9.74f,"dispatch"=>9.40f,"sweep"=>9.46f,_=>0
                };
#if LORD_LOCAL
                if(!SkinSettings.Alternate){
                    expectedTime=0; // Lord never rewinds its idle track after a baked clip.
                    var pos=combatArt.GetMeta("lord_pose").AsVector4();
                    var step=combatArt.GetMeta("lord_step").AsVector4();
                    var chest=combatArt.GetMeta("lord_chest").AsVector2();
                    var screen=((Node2D)layer).GetGlobalTransformWithCanvas();
                    var points=combatArt.GetMeta("lord_points").AsVector2Array();
                    pointsLog.Write(combatArt.GetMeta("lord_clock").AsSingle().ToString("F4",System.Globalization.CultureInfo.InvariantCulture));
                    foreach(var point in points){
                        var xy=screen*point;
                        pointsLog.Write(FormattableString.Invariant($",{xy.X:F3},{xy.Y:F3}"));
                    }
                    pointsLog.WriteLine();
                    var wingLayer=layer.GetNode<Node2D>("VoidWings");
                    var drift=wingLayer.Visible?wingLayer.Position.DistanceTo(chest):0;
                    rigLog.WriteLine(FormattableString.Invariant($"{frame},{t:F4},{clip},{pos.X},{pos.Y},{pos.Z},{pos.W},{step.X},{step.Y},{step.Z},{step.W},{chest.X},{chest.Y},{drift}"));
                    if(drift>.01f||step.Y>.01f||!pos.IsFinite())throw new Exception($"Disconnected Lord rig {frame} {step} {drift}");
                }
#endif
#if LORD_PACKED
                if(guardTest && clip=="idle" && previousClip=="writing" && BattleEffects.SplitWriting){
                    float writingPhase=Motions.Duration("writing")+(SkinSettings.Alternate?0:8.2f);
                    float phase=orb.GetMeta("frame").AsInt32()/20f;
                    if(!orb.Visible||action.Visible||!combatArt.Visible||Math.Abs(phase-writingPhase)>.10f||
                       (!SkinSettings.Alternate&&Math.Abs(combatArt.GetMeta("lord_clock").AsSingle()-writingPhase)>.10f))
                        throw new Exception($"Writing handoff at {phase}, expected {writingPhase}");
                    GD.Print($"[test] writing returned to idle at {phase}, orb {orb.Position}");
                }
#endif
                if(clip=="idle" && expectedTime>0 && action.GetMeta("frame").AsInt32()>=Motions.Duration(previousClip)*50-6){
                    float actual=state.Call("get_current",0).AsGodotObject().Call("get_track_time").AsSingle();
                    var anchor=new Vector2(Axis("orb_anchor","x"),-Math.Abs(Axis("orb_anchor","y")))*.205f;
                    if(Math.Abs(actual-expectedTime)>.15f || !orb.Visible ||
                       orb.Position.DistanceTo(orb.HasMeta("c1_wrist")?orb.GetMeta("c1_wrist").AsVector2()+new Vector2(12.054f,-35.3584f):anchor+new Vector2(0,-32.53f))>4)
                        throw new Exception($"Idle mismatch after {previousClip} at {actual}, orb {orb.Position}, palm {anchor}");
                    GD.Print($"[test] idle after {previousClip} at {actual}, orb {orb.Position}");
                }
                previousClip=clip;
                if(voidTest && layer.GetNodeOrNull<Node2D>("VoidWings") is { Visible:true } wing){
                    var pos=wing.Position;
                    if(!pos.IsFinite()||pos.Y>=-100||!float.IsFinite(wing.Rotation))
                        throw new Exception($"Invalid wing socket {clip} {pos}");
                    wingBounds[clip]=wingBounds.TryGetValue(clip,out var box)?box.Expand(pos):new Rect2(pos,Vector2.Zero);
                    sockets!.WriteLine(FormattableString.Invariant($"{frame},{clip},{index},{pos.X:F4},{pos.Y:F4},{wing.Rotation:F5},{wing.Modulate.A:F3}"));
                }
                csv.WriteLine(FormattableString.Invariant($"{t:F4},{hero.CurrentHp},{hero.Block},{clip},{index},{orb.Position.X:F1},{orb.Position.Y:F1}"));
                if(captureFrames){
                    using var im=tree.Root.GetTexture().GetImage();
                    if(im.SaveJpg(Path.Combine(path,$"f{frame:D5}.jpg"),.96f)!=Error.Ok)throw new IOException("frame");
                }
                times.WriteLine(t.ToString("F4",System.Globalization.CultureInfo.InvariantCulture));
                frame++;
            }
            await run;
            if(guardTest && System.Environment.GetEnvironmentVariable("GPT_REGENT_INVINCIBLE_VOID")=="1" &&
               System.Environment.GetEnvironmentVariable("GPT_REGENT_INVINCIBLE")=="1"){
                if(foldedFrames==0)throw new Exception("Missing Void Form fold");
                GD.Print("[test] exclusive mantle frames ",foldedFrames);
            }
#if !VOID_LORD
            if(voidTest){
                foreach(var name in new[]{"idle","powerBody","guard","strike","skill","hurt"}){
                    var size=wingBounds.GetValueOrDefault(name).Size;
                    GD.Print("[test] wing travel ",name," ",size);
                    if(size.X<.05f || size.Y<.05f)throw new Exception("Stationary wings on "+name);
                }
            }
#endif
#if VOID_LORD
            BattleEffects.InkReport(path);
#endif
            times.Flush();csv.Flush();
            File.WriteAllLines(Path.Combine(path,"cadence.csv"),cadence.Select(x=>x.ToString()));
            File.WriteAllLines(Path.Combine(path,"events.txt"),BattleEffects.Events.Select(e=>$"{e.Time-start} {e.Name}"));
            GD.Print(voidTest?"[test] void passed frames ":massTest?"[test] mass passed frames ":dustTest?"[test] stardust passed frames ":lunarTest?"[test] lunar passed frames ":sevenTest?"[test] seven passed frames ":radiateTest?"[test] radiate passed frames ":dotTest?"[test] dot passed frames ":bladeTest?"[test] blade passed frames ":guardTest?"[test] guard passed frames ":royalTest?"[test] royal passed frames ":breathTest?"[test] breath passed frames ":lanceTest?"[test] lance passed frames ":hammerTest?"[test] hammer passed frames ":pulseTest?"[test] pulse passed frames ":riftTest?"[test] rift passed frames ":starTest?"[test] star passed frames ":landingTest?"[test] landing passed frames ":rainTest?"[test] rain passed frames ":meteorTest?"[test] meteor passed frames ":"[test] ten motions passed frames ",frame);
            if(landingTest)NHoverTipSet.shouldBlockHoverTips=false;
            await NGame.Instance.ReturnToMainMenu();
            if(bladeTest&&BattleEffects.Events.LastOrDefault(e=>e.Name.StartsWith("blade ")).Name!="blade cleanup")
                throw new Exception("Blade field survived room exit");
            NGame.Instance.Quit();
        }
        catch(Exception e){GD.PrintErr("[test] ",e);Shot("failure");tree.Quit(1);}
    }
}
