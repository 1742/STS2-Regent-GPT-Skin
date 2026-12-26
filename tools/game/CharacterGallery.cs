#if LORD_PACKED && COMBAT_TEST
using Godot;
namespace GPTRegent;

// Draw both outfits through the game's renderers, without combat UI or card FX.
// The two instances share a 30 Hz director clock, never an animation state.
internal sealed partial class Motions {
    internal static async Task Gallery(SceneTree tree,string path,string clips){
        var view=new SubViewport{Size=new(1600,900),Disable3D=true,RenderTargetUpdateMode=SubViewport.UpdateMode.Always};
        tree.Root.AddChild(view);
        var mat=new ShaderMaterial{Shader=new Shader{Code="""
            shader_type canvas_item;
            void fragment(){
                vec2 q=vec2(fract(UV.x*2.),UV.y);
                float d=length((q-vec2(.5,.47))*vec2(.94,1.));
                vec3 ink=mix(vec3(.235,.235,.345),vec3(.079,.083,.14),smoothstep(.015,.72,d));
                float r=length((q-vec2(.5,.456))*vec2(800.,900.));
                float ring=(1.-smoothstep(.1,1.,abs(r-293.)))*.095+(1.-smoothstep(.1,1.,abs(r-300.)))*.048;
                ink+=vec3(1.,.83,.55)*ring;
                ink+=.12*vec3(.91,.81,.72)*(1.-smoothstep(.0,.0009,abs(UV.x-.5)))*sin(UV.y*3.14159);
                COLOR=vec4(ink,1.);
            }
            """}};
        view.AddChild(new ColorRect{Size=view.Size,Material=mat});
        var alt=SkinSettings.Alternate;
        var store=clips=="shop";
        var layers=new List<Node2D>();
        var players=new List<Motions>();
        foreach(bool astra in new[]{false,true}){
            SkinSettings.Set("alternateOutfit",astra);
            var layer=new Node2D();
            layers.Add(layer);view.AddChild(layer);
            layer.AddChild(new Polygon2D{Name="Shadow",Color=new Color(0,0,0,.31f),Visible=!store,
                Polygon=Enumerable.Range(0,64).Select(i=>new Vector2(48*MathF.Cos(i*MathF.Tau/64)-11,5*MathF.Sin(i*MathF.Tau/64))).ToArray()});
            var body=(Node2D)ClassDB.Instantiate("SpineSprite").AsGodotObject();
            body.Name="Body";body.Scale=Vector2.One*.205f;
            body.TextureFilter=CanvasItem.TextureFilterEnum.LinearWithMipmaps;
            layer.AddChild(body);
            body.Call("set_skeleton_data_res",Skin.Load(store?SkinSettings.ActorRoot+"shop/shop":"res://gpt_regent/regent-study"));
            body.Call("set_normal_material",Skin.Detail);
            var state=body.Call("get_animation_state").AsGodotObject();
            state.Call("set_animation",store?"relaxed_loop":"idle_loop",true,0);
            state.Call("set_time_scale",0f);
            body.Call("update_skeleton",0f);
            if(store)continue;
            var m=new Motions(layer,body);
            if(astra)m.EnableC1();else m.EnableLord(layer);
            players.Add(m);
        }
        SkinSettings.Set("alternateOutfit",alt);
        foreach(var id in clips.Split(',')){
            string dir=Path.Combine(path,id);
            Directory.CreateDirectory(dir);
            int count=id switch {"idle" or "shop"=>720,"death"=>172,"attack" or "skill"=>89,"hurt"=>48,
                _=>(int)Math.Ceiling(30*Duration(id))+22};
            var deaths=new Sprite2D?[2];
            GD.Print("[gallery] ",id," ",count);
            for(int i=0;i<count;i++){
                for(int j=0;j<2;j++){
                    var layer=layers[j];
                    float s=id switch {"power"=>1.52f,"death"=>1.97f,"guard" or "skill" or "hurt"=>2.02f,"attack"=>2.16f,_=>2.29f};
                    int shift=id switch {"power"=>0,"guard"=>-21,"skill"=>-15,"hurt"=>54,_=>22};
                    layer.Scale=Vector2.One*s;
                    layer.Position=new(400+800*j+shift,id=="power"?728:s<2.1f?782:811);
                    if(store){
                        var body=layer.GetNode<Node2D>("Body");
                        body.Call("get_animation_state").AsGodotObject().Call("get_current",0).AsGodotObject().Call("set_track_time",i/30f);
                        body.Call("update_skeleton",0f);continue;
                    }
                    var m=players[j];
                    const float dt=1/30f;
                    int tick=i-8;
                    if(id=="death"&&tick>=0){
                        var death=deaths[j]??=m.StartDeath(layer);
                        float time=tick*dt;
                        DeathFrame(death,time);m.DeathC1(death,time/5.4f);
                        layer.GetNode<Polygon2D>("Shadow").Modulate=new Color(1,1,1,1-Mathf.SmoothStep(.26f,3.92f,time));
                        continue;
                    }
                    if(tick==0&&id is "attack" or "skill"){
                        m.actor=id=="attack"?m.strikeActor:m.skillActor;
                        var a=m.actor!;
                        a.Reset(m.idleAge%24);a.Stars=8+m.clock;a.PrimeOrb();
                        if(id=="attack")a.HomeBias=new System.Numerics.Vector2(m.orb.Position.X,-m.orb.Position.Y)/.205f-a.Orb;
                        a.Aim();m.live=true;
                    }else if(tick==0&&id is not ("hurt" or "idle"))m.Play(id);
                    m.Step(dt,1);
                    if(m.live){
                        var a=m.actor!;
                        if(tick==30)a.Fire();
                        a.Tick(dt);
                        if(a.Phase=="idle")m.ResetAim();
                        else{if(a.Round>=6)a.Stars=8+m.clock;m.Present();}
                    }
                    m.StepC1(dt,id=="hurt"&&tick>=0&&tick<20,1);
                }
                await tree.ToSignal(RenderingServer.Singleton,RenderingServer.SignalName.FramePostDraw);
                using var image=view.GetTexture().GetImage();
                if(image.SaveJpg(Path.Combine(dir,$"{i:D4}.jpg"),.97f)!=Error.Ok)throw new IOException(id);
            }
        }
        view.QueueFree();
    }
}
#endif
