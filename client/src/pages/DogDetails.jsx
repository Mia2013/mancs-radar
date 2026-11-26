import { useParams } from "react-router";

const DogDetails = () => {
  const { dogId } = useParams();


	return <div>Állat részletek: {dogId}</div>;
};

export default DogDetails;
