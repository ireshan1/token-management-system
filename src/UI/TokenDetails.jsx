export default function TokenDetails(props) {
  return (
    <div className="bg-white shadow-lg rounded-2xl p-6 sm:p-10 w-full max-w-xs sm:max-w-sm md:max-w-md text-center mt-6">
      <h2 className="text-2xl sm:text-3xl font-semibold text-gray-700 mb-4 sm:mb-6">
        Your Token Number
      </h2>
      <div className="text-4xl sm:text-6xl font-bold text-blue-600 mb-4 sm:mb-6">
        {props.tokenNo}
      </div>
      <p className="text-lg sm:text-xl text-gray-600">
        Please Proceed to Counter{" "}
        <span className="text-green-600 font-bold">{props.counter}</span>
      </p>
    </div>
  );
}
