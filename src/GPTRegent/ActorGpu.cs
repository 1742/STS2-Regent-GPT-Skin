using AstraStudy;
using Godot;
using System.Runtime.InteropServices;
using RD=Godot.RenderingDevice;

namespace GPTRegent;

// Only use the engine's main device on its render thread. The output stays
// resident and is sampled by the existing sprite and rim in the same frame.
internal sealed partial class ActorGpu : IDisposable {
    const RD.TextureUsageBits Usage=RD.TextureUsageBits.StorageBit|RD.TextureUsageBits.SamplingBit|RD.TextureUsageBits.CanCopyFromBit;
    const RD.DataFormat Format=RD.DataFormat.R8G8B8A8Unorm;
    static readonly Dictionary<Rig,Shared> shared=new();
    sealed class Shared {
        internal int users;
        internal Rid shader,pipeline,atlas;
        internal void Init(RD rd,Rig rig){
            using var src=new RDShaderSource {SourceCompute=Compute};
            using var code=rd.ShaderCompileSpirVFromSource(src);
            if(code==null||code.CompileErrorCompute.Length!=0)throw new InvalidOperationException(code?.CompileErrorCompute??"No compute compiler");
            shader=Require(rd.ShaderCreateFromSpirV(code,"GPTRegentActor"));
            pipeline=Require(rd.ComputePipelineCreate(shader));
            if(!rd.ComputePipelineIsValid(pipeline))throw new InvalidOperationException("Invalid actor pipeline");
            atlas=Require(rd.StorageBufferCreate((uint)rig.packed.Length,rig.packed));
        }
    }
    readonly RD rd;
    readonly Rig rig;
    readonly RasterBatch batch;
    Shared? resources;
    Rid commands,tiles,output,set;
    Texture2Drd? texture;
    ActorGpu(RD device,Rig artwork,AstraStudy.Canvas canvas){
        rd=device;rig=artwork;batch=new(canvas.W,canvas.H);
    }
    static Rid Require(Rid id)=>id.IsValid?id:throw new InvalidOperationException("Actor GPU allocation failed");
    static RDUniform Binding(int index,Rid id){
        var u=new RDUniform{Binding=index,UniformType=index==3?RD.UniformType.Image:RD.UniformType.StorageBuffer};
        u.AddId(id);
        return u;
    }
    void Init(AstraStudy.Canvas canvas){
        if(!shared.TryGetValue(rig,out resources)){
            resources=new Shared {users=1};
            resources.Init(rd,rig);
            shared.Add(rig,resources);
        }else resources.users++;
        commands=Require(rd.StorageBufferCreate(RasterBatch.MaxCommands*RasterBatch.Stride*16));
        tiles=Require(rd.StorageBufferCreate(RasterBatch.MaxIndices*4));
        using var format=new RDTextureFormat{Width=(uint)canvas.W,Height=(uint)canvas.H,Format=Format,UsageBits=Usage};
        using var view=new RDTextureView();
        output=Require(rd.TextureCreate(format,view));
        using var atlas=Binding(0,resources.atlas);
        using var stream=Binding(1,commands);
        using var bins=Binding(2,tiles);
        using var image=Binding(3,output);
        var inputs=new Godot.Collections.Array<RDUniform>{atlas,stream,bins,image};
        set=Require(rd.UniformSetCreate(inputs,resources.shader,0));
        texture=new Texture2Drd {TextureRdRid=output};
        GD.Print($"[gpu] actor ready lord={rig.lord} users={resources.users} atlas={rig.packed.Length}");
    }
    internal static ActorGpu? Create(Rig rig,AstraStudy.Canvas canvas){
        ActorGpu? gpu=null;
        try{
            if(!RenderingServer.IsOnRenderThread())throw new NotSupportedException("Separate render thread");
            var rd=RenderingServer.GetRenderingDevice();
            if(rd==null||!rd.TextureIsFormatSupportedForUsage(Format,Usage))throw new NotSupportedException("No RGBA8 compute output");
            gpu=new(rd,rig,canvas);
            gpu.Init(canvas);
            return gpu;
        }catch(Exception e){
            gpu?.Dispose();
            GD.Print("[gpu] CPU fallback ",e.Message);
            return null;
        }
    }
    void Upload(Rid buffer,ReadOnlySpan<byte> bytes){
        if(rd.BufferUpdate(buffer,0,(uint)bytes.Length,bytes)!=Error.Ok)throw new InvalidOperationException("Actor upload failed");
    }
    internal Texture2D Render(Actor actor){
        batch.Begin();
        actor.canvas.batch=batch;
        try{actor.Draw();}finally{actor.canvas.batch=null;}
        int n=batch.Pack();
        Upload(commands,MemoryMarshal.AsBytes(batch.words.AsSpan(0,batch.Count*RasterBatch.Stride)));
        Upload(tiles,MemoryMarshal.AsBytes(batch.indices.AsSpan(0,n)));
        long list=rd.ComputeListBegin();
        try{
            rd.ComputeListBindComputePipeline(list,resources!.pipeline);
            rd.ComputeListBindUniformSet(list,set,0);
            rd.ComputeListDispatch(list,(uint)batch.Columns,(uint)batch.Rows,1);
        }finally{rd.ComputeListEnd();}
        return texture!;
    }
    public void Dispose(){
        if(resources==null)return;
        if(texture!=null){texture.TextureRdRid=default;texture.Dispose();texture=null;}
        void Release(Rid id){if(id.IsValid)rd.FreeRid(id);}
        Release(set);Release(output);Release(tiles);Release(commands);
        if(--resources.users==0){
            shared.Remove(rig);
            Release(resources.atlas);Release(resources.pipeline);Release(resources.shader);
        }
        resources=null;
        GD.Print("[gpu] actor released");
    }
}
