import { photos } from "../../assets/photos";
import { ImageStory } from "../common/EditorialSections";

export default function InstituteStory() {
  return (
    <ImageStory
      eyebrow="An institute built around practice"
      title={<>A place to learn<br /><em>with your hands.</em></>}
      body="Mirror Institute brings bakery, culinary arts and café training together in one practical learning environment. We believe skill grows through doing: observing closely, practicing thoughtfully, asking questions and trying again."
      image={photos.kitchen}
      imageAlt="A bright professional teaching kitchen"
      side="right"
    />
  );
}
