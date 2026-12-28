namespace GPTRegent;

// A nonzero explicit default lets Skin Changer assign the base entry to Astra.
// Keep managed choices separate from the user's native outfit preference.
public enum Outfit { Astra=1, Lord=2 }
public sealed class AppearanceSettings {
    public static AppearanceSettings Current {get;}=new();
    public Outfit Outfit {get;set;}=Outfit.Astra;
}
