using UnityEngine;
using UnityEngine.UI;

// Build step 17: put this on the Canvas (or any object in the scene).
// Connect the slider's On Value Changed event to ChangeVolume.
public class SoundSlider : MonoBehaviour
{
    [SerializeField]
    private Slider volumeSlider;    // drag the slider here

    void Start()
    {
        // The first time the game runs, start at full volume.
        if (!PlayerPrefs.HasKey("musicVolume"))
        {
            PlayerPrefs.SetFloat("musicVolume", 1);
        }
        Load();
    }

    // Called by the slider whenever the player moves it.
    public void ChangeVolume()
    {
        AudioListener.volume = volumeSlider.value;
        Save();
    }

    // Read the saved volume, show it on the slider, and apply it.
    private void Load()
    {
        volumeSlider.value = PlayerPrefs.GetFloat("musicVolume");
        AudioListener.volume = volumeSlider.value;
    }

    private void Save()
    {
        PlayerPrefs.SetFloat("musicVolume", volumeSlider.value);
    }
}
